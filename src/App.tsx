import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { GameCatalog } from './components/GameCatalog';
import { GameDetailModal } from './components/GameDetailModal';
import { Header } from './components/Header';
import { HeroCarousel } from './components/HeroCarousel';
import { LibraryVault } from './components/LibraryVault';
import { MembershipSection } from './components/MembershipSection';
import { GAMES, HERO_GAMES, TIERS, calculateTier } from './data/storeData';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from './firebase';
import type {
  CartItem,
  Game,
  LibraryItem,
  Platform,
  TierKey,
  UserProfile,
} from './types/store';

const CART_STORAGE_KEY = 'azurenex_cart_v1';
const KAKAO_ACCOUNT_PREFIX = 'azurenex_kakao_profile_v1_';

const GUEST_USER: UserProfile = {
  uid: '',
  name: '게스트',
  email: '',
  provider: null,
  consolePreference: 'PS5 & Xbox 듀얼 유저',
  tier: 'BRONZE',
  points: 0,
  totalSpent: 0,
};

function sanitizeNickname(raw: string | null | undefined): string {
  const cleaned = (raw || '').trim().slice(0, 50);
  return cleaned.length > 0 ? cleaned : '게이머';
}

function loadSavedCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface KakaoAccountStore {
  user: UserProfile;
  library: LibraryItem[];
}

function loadKakaoAccountStore(
  kakaoId: string,
  kakaoName: string
): KakaoAccountStore {
  try {
    const raw = localStorage.getItem(`${KAKAO_ACCOUNT_PREFIX}${kakaoId}`);
    if (raw) {
      const parsed = JSON.parse(raw) as KakaoAccountStore;
      return {
        user: {
          ...parsed.user,
          uid: kakaoId,
          provider: 'kakao',
        },
        library: Array.isArray(parsed.library) ? parsed.library : [],
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    user: {
      uid: kakaoId,
      name: sanitizeNickname(kakaoName),
      email: '',
      provider: 'kakao',
      consolePreference: 'PS5 & Xbox 듀얼 유저',
      tier: 'BRONZE',
      points: 5000,
      totalSpent: 0,
    },
    library: [],
  };
}

function saveKakaoAccountStore(
  kakaoId: string,
  user: UserProfile,
  library: LibraryItem[]
) {
  try {
    localStorage.setItem(
      `${KAKAO_ACCOUNT_PREFIX}${kakaoId}`,
      JSON.stringify({ user, library })
    );
  } catch {
    // ignore storage errors
  }
}

export default function App() {
  const [user, setUser] = useState<UserProfile>(GUEST_USER);
  const [cart, setCart] = useState<CartItem[]>(() => loadSavedCart());
  const [library, setLibrary] = useState<LibraryItem[]>([]);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [kakaoStatus, setKakaoStatus] = useState<{
    configured: boolean;
    callbackUrl: string;
  } | null>(null);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3400);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const syncKakaoSession = useCallback(async () => {
    try {
      const resp = await fetch('/api/auth/kakao/session', {
        credentials: 'include',
      });
      if (!resp.ok) return false;
      const data = (await resp.json()) as {
        authenticated: boolean;
        user?: { id: string; name: string; provider: 'kakao' };
      };
      if (data.authenticated && data.user) {
        const stored = loadKakaoAccountStore(data.user.id, data.user.name);
        setUser(stored.user);
        setLibrary(stored.library);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  // Check Kakao OAuth configuration status
  useEffect(() => {
    fetch('/api/auth/kakao/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setKakaoStatus(data);
      })
      .catch(() => {});
  }, []);

  // Listen to Firebase Auth state & sync Firestore profile + library
  useEffect(() => {
    let unsubUserDoc: (() => void) | null = null;
    let unsubLib: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (unsubUserDoc) {
        unsubUserDoc();
        unsubUserDoc = null;
      }
      if (unsubLib) {
        unsubLib();
        unsubLib = null;
      }

      if (firebaseUser) {
        const uid = firebaseUser.uid;
        const userDocRef = doc(db, 'users', uid);

        try {
          const snap = await getDoc(userDocRef);
          if (!snap.exists()) {
            const initialName = sanitizeNickname(firebaseUser.displayName);
            await setDoc(userDocRef, {
              uid,
              displayName: initialName,
              consolePreference: 'PS5 & Xbox 듀얼 유저',
              tier: 'BRONZE',
              points: 5000,
              totalSpent: 0,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
        }

        unsubUserDoc = onSnapshot(
          userDocRef,
          (docSnap) => {
            if (!docSnap.exists()) return;
            const data = docSnap.data();
            setUser({
              uid,
              name: sanitizeNickname(data.displayName),
              email: firebaseUser.email || '',
              provider: 'google',
              consolePreference:
                typeof data.consolePreference === 'string'
                  ? data.consolePreference
                  : 'PS5 & Xbox 듀얼 유저',
              tier: (['BRONZE', 'SILVER', 'GOLD', 'VIP'].includes(data.tier)
                ? data.tier
                : 'BRONZE') as TierKey,
              points: typeof data.points === 'number' ? data.points : 0,
              totalSpent:
                typeof data.totalSpent === 'number' ? data.totalSpent : 0,
            });
          },
          (error) => {
            handleFirestoreError(error, OperationType.GET, `users/${uid}`);
          }
        );

        const libQuery = query(
          collection(db, 'users', uid, 'library'),
          where('ownerId', '==', uid)
        );
        unsubLib = onSnapshot(
          libQuery,
          (snapshot) => {
            const nextLib: LibraryItem[] = snapshot.docs.map((d) => {
              const data = d.data();
              const gameId = Number(data.gameId);
              const catalogMatch = GAMES.find((g) => g.id === gameId);
              return {
                id: gameId,
                title: String(data.title || catalogMatch?.title || ''),
                platform: (data.platform === 'XBOX' ? 'XBOX' : 'PS5') as Platform,
                key: String(data.key || ''),
                size: String(data.size || catalogMatch?.size || ''),
                purchasedAt: String(data.purchasedAt || '보유 중'),
                cardImg: catalogMatch?.cardImg || '',
              };
            });
            setLibrary(nextLib);
          },
          (error) => {
            handleFirestoreError(
              error,
              OperationType.LIST,
              `users/${uid}/library`
            );
          }
        );

        setAuthReady(true);
      } else {
        const hasKakao = await syncKakaoSession();
        if (!hasKakao) {
          setUser(GUEST_USER);
          setLibrary([]);
        }
        setAuthReady(true);
      }
    });

    return () => {
      unsubAuth();
      if (unsubUserDoc) unsubUserDoc();
      if (unsubLib) unsubLib();
    };
  }, [syncKakaoSession]);

  // Listen for Kakao OAuth popup completion
  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      const origin = event.origin;
      if (
        !origin.endsWith('.run.app') &&
        !origin.includes('localhost') &&
        origin !== window.location.origin
      ) {
        return;
      }
      if (
        event.data?.type === 'OAUTH_AUTH_SUCCESS' &&
        event.data?.provider === 'kakao'
      ) {
        const ok = await syncKakaoSession();
        setIsSigningIn(false);
        if (ok) {
          setAuthError(null);
          setIsAuthOpen(false);
          showToast('카카오톡 계정으로 로그인되었습니다.');
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [syncKakaoSession, showToast]);

  const handleGoogleLogin = useCallback(async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await fetch('/api/auth/kakao/logout', {
        method: 'POST',
        credentials: 'include',
      }).catch(() => {});
      await signInWithPopup(auth, googleProvider);
      setIsAuthOpen(false);
      showToast('Google 계정으로 로그인되었습니다.');
    } catch (error) {
      const code = (error as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Google 로그인 창이 닫혔습니다. 다시 시도해주세요.');
      } else {
        setAuthError('Google 로그인에 실패했습니다. 팝업 허용 여부를 확인해주세요.');
      }
    } finally {
      setIsSigningIn(false);
    }
  }, [showToast]);

  const handleKakaoLogin = useCallback(async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      const resp = await fetch('/api/auth/kakao/url', {
        credentials: 'include',
      });
      const contentType = resp.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setAuthError(
          '현재 정적 호스팅 환경에서는 카카오톡 서버 로그인을 사용할 수 없습니다. Google 로그인을 이용해주세요.'
        );
        setIsSigningIn(false);
        return;
      }
      const data = (await resp.json()) as {
        url?: string;
        error?: string;
        message?: string;
        callbackUrl?: string;
      };

      if (!resp.ok || !data.url) {
        if (data.callbackUrl) {
          setKakaoStatus({ configured: false, callbackUrl: data.callbackUrl });
        }
        setAuthError(
          data.message ||
            '카카오톡 OAuth 설정(KAKAO_CLIENT_ID)이 필요합니다.'
        );
        setIsSigningIn(false);
        return;
      }

      const authWindow = window.open(
        data.url,
        'kakao_oauth_popup',
        'width=520,height=680'
      );
      if (!authWindow) {
        setAuthError(
          '브라우저 팝업이 차단되었습니다. 팝업 허용 후 다시 시도해주세요.'
        );
        setIsSigningIn(false);
      }
    } catch {
      setAuthError('카카오톡 로그인 서버와 통신할 수 없습니다.');
      setIsSigningIn(false);
    }
  }, []);

  const handleUpdateProfile = useCallback(
    async (displayName: string, consolePreference: string) => {
      const safeName = sanitizeNickname(displayName);
      const safeConsole = consolePreference.slice(0, 50);

      if (user.provider === 'google' && auth.currentUser) {
        const uid = auth.currentUser.uid;
        try {
          await updateDoc(doc(db, 'users', uid), {
            displayName: safeName,
            consolePreference: safeConsole,
            updatedAt: serverTimestamp(),
          });
          setIsAuthOpen(false);
          showToast('계정 프로필이 저장되었습니다.');
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
        }
      } else if (user.provider === 'kakao' && user.uid) {
        const nextUser: UserProfile = {
          ...user,
          name: safeName,
          consolePreference: safeConsole,
        };
        setUser(nextUser);
        saveKakaoAccountStore(user.uid, nextUser, library);
        setIsAuthOpen(false);
        showToast('계정 프로필이 저장되었습니다.');
      }
    },
    [user, library, showToast]
  );

  const handleLogout = useCallback(async () => {
    if (user.provider === 'google') {
      await signOut(auth);
    } else if (user.provider === 'kakao') {
      await fetch('/api/auth/kakao/logout', {
        method: 'POST',
        credentials: 'include',
      }).catch(() => {});
    }
    setUser(GUEST_USER);
    setLibrary([]);
    setIsAuthOpen(false);
    showToast('로그아웃되었습니다.');
  }, [user.provider, showToast]);

  const ownedIds = library.map((item) => item.id);

  const scrollToLibrary = useCallback(() => {
    const el = document.getElementById('library');
    el?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleAddToCart = useCallback(
    (game: Game, platform?: Platform) => {
      if (ownedIds.includes(game.id)) {
        showToast('이미 라이브러리에 보유 중인 게임입니다.');
        return;
      }
      const chosenPlatform = platform || game.platforms[0];
      setCart((prev) => {
        if (prev.some((item) => item.gameId === game.id)) {
          showToast('이미 장바구니에 담긴 타이틀입니다.');
          return prev;
        }
        showToast(`[${game.title}] 장바구니에 담겼습니다.`);
        return [...prev, { gameId: game.id, selectedPlatform: chosenPlatform }];
      });
    },
    [ownedIds, showToast]
  );

  const handleQuickBuy = useCallback(
    (game: Game, platform?: Platform) => {
      if (ownedIds.includes(game.id)) {
        scrollToLibrary();
        showToast('이미 보유 중인 타이틀입니다. 보관함에서 바로 실행하세요.');
        return;
      }
      const chosenPlatform = platform || game.platforms[0];
      setCart((prev) => {
        if (prev.some((item) => item.gameId === game.id)) {
          return prev.map((item) =>
            item.gameId === game.id
              ? { ...item, selectedPlatform: chosenPlatform }
              : item
          );
        }
        return [...prev, { gameId: game.id, selectedPlatform: chosenPlatform }];
      });
      setIsCartOpen(true);
    },
    [ownedIds, scrollToLibrary, showToast]
  );

  const handleRemoveFromCart = useCallback((gameId: number) => {
    setCart((prev) => prev.filter((item) => item.gameId !== gameId));
  }, []);

  const handleChangeCartPlatform = useCallback(
    (gameId: number, platform: Platform) => {
      setCart((prev) =>
        prev.map((item) =>
          item.gameId === gameId ? { ...item, selectedPlatform: platform } : item
        )
      );
    },
    []
  );

  const handleCheckout = useCallback(
    async (usedPoints: number, paymentMethod: string) => {
      if (cart.length === 0) {
        showToast('결제할 게임을 먼저 담아주세요.');
        return;
      }

      if (!user.provider) {
        setIsCartOpen(false);
        setAuthError(null);
        setIsAuthOpen(true);
        showToast(
          '결제 및 라이선스 발급을 위해 Google 또는 카카오톡으로 로그인해주세요.'
        );
        return;
      }

      const subtotal = cart.reduce((sum, item) => {
        const game = GAMES.find((g) => g.id === item.gameId);
        return sum + (game ? game.price : 0);
      }, 0);

      const safeUsedPoints = Math.min(
        Math.max(0, Math.floor(usedPoints)),
        user.points,
        subtotal
      );
      const finalAmount = subtotal - safeUsedPoints;
      const earnedPoints = Math.floor(finalAmount * TIERS[user.tier].rate);
      const nextPoints = user.points - safeUsedPoints + earnedPoints;
      const nextTotalSpent = user.totalSpent + finalAmount;
      const nextTier = calculateTier(nextTotalSpent);

      const newItems: LibraryItem[] = cart
        .map((cartItem) => {
          const game = GAMES.find((g) => g.id === cartItem.gameId);
          if (!game) return null;
          const randomChunk = Math.random()
            .toString(36)
            .substring(2, 6)
            .toUpperCase();
          const randomDigits = Math.floor(1000 + Math.random() * 9000);
          return {
            id: game.id,
            title: game.title,
            platform: cartItem.selectedPlatform,
            key: `AZNX-${randomChunk}-${randomDigits}-${cartItem.selectedPlatform}`,
            size: game.size,
            purchasedAt: '방금 결제 완료',
            cardImg: game.cardImg,
          };
        })
        .filter((item): item is LibraryItem => Boolean(item));

      if (user.provider === 'google' && auth.currentUser) {
        const uid = auth.currentUser.uid;
        try {
          const batch = writeBatch(db);
          batch.update(doc(db, 'users', uid), {
            points: nextPoints,
            totalSpent: nextTotalSpent,
            tier: nextTier,
            updatedAt: serverTimestamp(),
          });

          for (const item of newItems) {
            const docId = `game_${item.id}`;
            batch.set(doc(db, 'users', uid, 'library', docId), {
              gameId: item.id,
              ownerId: uid,
              title: item.title.slice(0, 100),
              platform: item.platform,
              key: item.key.slice(0, 64),
              size: item.size.slice(0, 30),
              purchasedAt: item.purchasedAt.slice(0, 40),
              createdAt: serverTimestamp(),
            });
          }

          await batch.commit();
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
        }
      } else if (user.provider === 'kakao' && user.uid) {
        const nextUser: UserProfile = {
          ...user,
          points: nextPoints,
          totalSpent: nextTotalSpent,
          tier: nextTier,
        };
        const nextLibrary = [...newItems, ...library];
        setUser(nextUser);
        setLibrary(nextLibrary);
        saveKakaoAccountStore(user.uid, nextUser, nextLibrary);
      }

      setCart([]);
      setIsCartOpen(false);
      scrollToLibrary();

      const tierUpgradeNote =
        nextTier !== user.tier ? ` (${nextTier} 등급 승급!)` : '';
      showToast(
        `${paymentMethod} 완료 · +${earnedPoints.toLocaleString()}P 적립${tierUpgradeNote}`
      );
    },
    [cart, user, library, scrollToLibrary, showToast]
  );

  const handleCopyKey = useCallback(
    (key: string) => {
      navigator.clipboard?.writeText(key).catch(() => {});
      showToast(`디지털 리딤 코드(${key})가 복사되었습니다.`);
    },
    [showToast]
  );

  return (
    <div className="min-h-screen bg-[#070D19] text-[#F1F6FF] flex flex-col">
      <Header
        cartCount={cart.length}
        libraryCount={library.length}
        authProvider={user.provider}
        userName={user.name}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => {
          setAuthError(null);
          setIsAuthOpen(true);
        }}
      />

      <main className="flex-1">
        <HeroCarousel
          slides={HERO_GAMES}
          ownedIds={ownedIds}
          onQuickBuy={(game) => handleQuickBuy(game)}
          onAddToCart={(game) => handleAddToCart(game)}
          onGoToLibrary={scrollToLibrary}
        />

        <MembershipSection
          user={user}
          onOpenAuth={() => {
            setAuthError(null);
            setIsAuthOpen(true);
          }}
        />

        <GameCatalog
          games={GAMES}
          userTier={user.tier}
          ownedIds={ownedIds}
          onAddToCart={(game) => handleAddToCart(game)}
          onQuickBuy={(game) => handleQuickBuy(game)}
          onSelectGame={(game) => setSelectedGame(game)}
          onGoToLibrary={scrollToLibrary}
        />

        <LibraryVault
          items={library}
          onCopyKey={handleCopyKey}
          onNotify={showToast}
        />
      </main>

      <footer className="border-t border-white/10 bg-[#050912] py-10 px-6 text-center">
        <p className="font-display text-sm font-bold text-white tracking-wide mb-1.5">
          AZURENEX DIGITAL GAME STORE
        </p>
        <p className="text-xs text-[#94A8C7]">
          PlayStation 5 &amp; Xbox Series X|S 디지털 코드 스토어 · 결제 즉시 라이선스 발급
        </p>
        {!authReady && (
          <p className="sr-only">계정 상태를 확인하는 중입니다.</p>
        )}
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        games={GAMES}
        user={user}
        onRemoveItem={handleRemoveFromCart}
        onChangePlatform={handleChangeCartPlatform}
        onCheckout={handleCheckout}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        user={user}
        isSigningIn={isSigningIn}
        kakaoStatus={kakaoStatus}
        authError={authError}
        onGoogleLogin={handleGoogleLogin}
        onKakaoLogin={handleKakaoLogin}
        onUpdateProfile={handleUpdateProfile}
        onLogout={handleLogout}
      />

      <GameDetailModal
        game={selectedGame}
        userTier={user.tier}
        isOwned={selectedGame ? ownedIds.includes(selectedGame.id) : false}
        onClose={() => setSelectedGame(null)}
        onAddToCart={handleAddToCart}
        onQuickBuy={handleQuickBuy}
        onGoToLibrary={scrollToLibrary}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 max-w-sm bg-[#0E172A] border border-[#A3FF12]/60 text-[#F1F6FF] px-4 py-3 rounded-xl shadow-2xl text-sm font-semibold"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
