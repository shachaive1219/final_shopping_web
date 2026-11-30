import { Trash2, X, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TIERS } from '../data/storeData';
import type { CartItem, Game, Platform, UserProfile } from '../types/store';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  games: Game[];
  user: UserProfile;
  onRemoveItem: (gameId: number) => void;
  onChangePlatform: (gameId: number, platform: Platform) => void;
  onCheckout: (usedPoints: number, paymentMethod: string) => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  games,
  user,
  onRemoveItem,
  onChangePlatform,
  onCheckout,
}: CartDrawerProps) {
  const [usedPointsRaw, setUsedPointsRaw] = useState<string>('0');
  const [paymentMethod, setPaymentMethod] = useState('AZURENEX 원클릭 카드결제');

  useEffect(() => {
    if (isOpen) {
      setUsedPointsRaw('0');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const cartDetails = cart
    .map((item) => {
      const game = games.find((g) => g.id === item.gameId);
      return game ? { ...item, game } : null;
    })
    .filter((entry): entry is { gameId: number; selectedPlatform: Platform; game: Game } =>
      Boolean(entry)
    );

  const subtotal = cartDetails.reduce((sum, entry) => sum + entry.game.price, 0);
  const parsedPoints = Math.max(0, parseInt(usedPointsRaw || '0', 10) || 0);
  const validUsedPoints = Math.min(parsedPoints, user.points, subtotal);
  const finalAmount = subtotal - validUsedPoints;
  const tierInfo = TIERS[user.tier];
  const earnedPoints = Math.floor(finalAmount * tierInfo.rate);

  const handleUseAllPoints = () => {
    const maxUsable = Math.min(user.points, subtotal);
    setUsedPointsRaw(String(maxUsable));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#030710]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="장바구니 및 즉시 결제"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-[#0E172A] border-l border-white/10 h-full flex flex-col justify-between shadow-2xl">
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <h3 className="font-display text-xl font-bold text-white">
              장바구니 &amp; 즉시 결제
            </h3>
            <p className="text-xs text-[#94A8C7] mt-0.5 tabular-nums">
              {cartDetails.length}개 타이틀 선택됨
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="장바구니 닫기"
            className="p-2 text-[#94A8C7] hover:text-white rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cartDetails.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm text-[#94A8C7] mb-4">
                장바구니가 비어 있습니다. 스토어에서 게임을 선택해주세요.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="bg-[#007FFF] hover:bg-[#1A8CFF] text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                스토어 둘러보기
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {cartDetails.map(({ game, selectedPlatform }) => (
                  <div
                    key={game.id}
                    className="bg-[#070D19] border border-white/10 rounded-xl p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-white truncate">
                        {game.title}
                      </h4>
                      <div className="flex items-center gap-2 mt-1 text-xs text-[#94A8C7] tabular-nums">
                        {game.platforms.length > 1 ? (
                          <select
                            aria-label={`${game.title} 플랫폼 선택`}
                            value={selectedPlatform}
                            onChange={(e) =>
                              onChangePlatform(
                                game.id,
                                e.target.value as Platform
                              )
                            }
                            className="bg-[#0E172A] border border-white/15 rounded px-2 py-0.5 text-xs text-white focus:outline-none focus:border-[#A3FF12]"
                          >
                            {game.platforms.map((p) => (
                              <option key={p} value={p}>
                                {p === 'PS5' ? 'PS5' : 'Xbox Series X|S'}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span>
                            {selectedPlatform === 'PS5'
                              ? 'PlayStation 5'
                              : 'Xbox Series X|S'}
                          </span>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{game.size}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-display font-bold text-sm text-white tabular-nums">
                        ₩{game.price.toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(game.id)}
                        aria-label={`${game.title} 삭제`}
                        className="p-1.5 text-[#94A8C7] hover:text-rose-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-white/10 space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#CBD5E1] mb-2">
                    <label htmlFor="cart-points-input">보유 포인트 사용</label>
                    <span className="text-[#A3FF12] tabular-nums">
                      보유 {user.points.toLocaleString()} P
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      id="cart-points-input"
                      type="number"
                      min={0}
                      max={Math.min(user.points, subtotal)}
                      step={100}
                      value={usedPointsRaw}
                      onChange={(e) => setUsedPointsRaw(e.target.value)}
                      className="flex-1 bg-[#070D19] border border-white/15 focus:border-[#A3FF12] focus:outline-none rounded-lg px-3 py-2 text-sm text-white tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={handleUseAllPoints}
                      className="border border-white/15 hover:border-[#A3FF12] text-xs font-bold text-white hover:text-[#A3FF12] px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      전액 사용
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cart-payment-method"
                    className="block text-xs font-semibold text-[#CBD5E1] mb-2"
                  >
                    결제 수단
                  </label>
                  <select
                    id="cart-payment-method"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full bg-[#070D19] border border-white/15 focus:border-[#A3FF12] focus:outline-none rounded-lg px-3 py-2.5 text-sm text-white"
                  >
                    <option value="AZURENEX 원클릭 카드결제">
                      AZURENEX 원클릭 카드결제
                    </option>
                    <option value="카카오페이 / 토스페이 즉시승인">
                      카카오페이 / 토스페이 즉시승인
                    </option>
                    <option value="PSN / Xbox 월렛 통합결제">
                      PSN / Xbox 월렛 통합결제
                    </option>
                  </select>
                </div>
              </div>
            </>
          )}
        </div>

        {cartDetails.length > 0 && (
          <div className="px-6 py-5 border-t border-white/10 bg-[#070D19] space-y-4">
            <div className="space-y-1.5 text-sm tabular-nums">
              <div className="flex justify-between text-[#94A8C7]">
                <span>상품 합계</span>
                <span>₩{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#94A8C7]">
                <span>포인트 할인</span>
                <span className="text-[#A3FF12]">
                  -₩{validUsedPoints.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-[#94A8C7]">
                <span>
                  예상 적립 ({tierInfo.name} {Math.round(tierInfo.rate * 100)}%)
                </span>
                <span className="text-[#60A5FA]">
                  +{earnedPoints.toLocaleString()} P
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-2.5 border-t border-white/10 text-base font-extrabold text-white">
                <span>최종 결제 금액</span>
                <span className="font-display text-xl text-[#A3FF12]">
                  ₩{finalAmount.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onCheckout(validUsedPoints, paymentMethod)}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#A3FF12] hover:bg-[#B5FF3D] text-[#070D19] font-extrabold text-sm py-3.5 px-4 rounded-xl transition-colors cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>
                {user.provider
                  ? '결제 확정 및 즉시 다운로드 잠금해제'
                  : 'Google · 카카오톡 로그인 후 결제 확정'}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
