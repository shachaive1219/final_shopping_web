import { AlertCircle, LogOut, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TIERS } from '../data/storeData';
import type { UserProfile } from '../types/store';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  isSigningIn: boolean;
  kakaoStatus: { configured: boolean; callbackUrl: string } | null;
  authError: string | null;
  onGoogleLogin: () => void;
  onKakaoLogin: () => void;
  onUpdateProfile: (displayName: string, consolePreference: string) => void;
  onLogout: () => void;
}

export function AuthModal({
  isOpen,
  onClose,
  user,
  isSigningIn,
  kakaoStatus,
  authError,
  onGoogleLogin,
  onKakaoLogin,
  onUpdateProfile,
  onLogout,
}: AuthModalProps) {
  const [nickname, setNickname] = useState(user.name);
  const [consolePreference, setConsolePreference] = useState(
    user.consolePreference
  );

  useEffect(() => {
    if (isOpen) {
      setNickname(user.name);
      setConsolePreference(user.consolePreference);
    }
  }, [isOpen, user]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isLoggedIn = user.provider !== null;
  const providerLabel =
    user.provider === 'google'
      ? 'Google 계정 연동됨'
      : user.provider === 'kakao'
        ? '카카오톡 계정 연동됨'
        : '';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nickname.trim().slice(0, 50) || '게이머';
    onUpdateProfile(cleaned, consolePreference);
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center p-4 bg-[#030710]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="내 계정 및 로그인"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-[#0E172A] border border-white/15 rounded-2xl p-6 sm:p-7 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="창 닫기"
          className="absolute top-5 right-5 p-1.5 text-[#94A8C7] hover:text-white rounded-lg cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        {!isLoggedIn ? (
          <div>
            <h3 className="font-display text-xl font-bold text-white mb-1.5 pr-6">
              AZURENEX 로그인
            </h3>
            <p className="text-xs sm:text-sm text-[#94A8C7] leading-relaxed mb-6">
              안전한 디지털 라이선스 발급 및 포인트 적립을 위해 Google 또는 카카오톡 계정으로만 로그인할 수 있습니다.
            </p>

            {authError && (
              <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-950/40 p-3.5 text-xs text-rose-200 flex items-start gap-2.5">
                <AlertCircle
                  className="w-4 h-4 text-rose-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1 min-w-0">
                  <p className="font-semibold">{authError}</p>
                  {kakaoStatus && !kakaoStatus.configured && (
                    <p className="text-[11px] text-rose-200/80 break-all">
                      콜백 URL: {kakaoStatus.callbackUrl}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <button
                type="button"
                disabled={isSigningIn}
                onClick={onGoogleLogin}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-3 bg-white hover:bg-slate-100 disabled:opacity-60 text-[#0F172A] font-bold text-sm px-4 py-3 rounded-xl transition-colors cursor-pointer"
              >
                <svg
                  className="w-5 h-5 shrink-0"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>Google로 계속하기</span>
              </button>

              <button
                type="button"
                disabled={isSigningIn}
                onClick={onKakaoLogin}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-3 bg-[#FEE500] hover:bg-[#F5DC00] disabled:opacity-60 text-[#191919] font-bold text-sm px-4 py-3 rounded-xl transition-colors cursor-pointer"
              >
                <svg
                  className="w-5 h-5 shrink-0"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fill="#191919"
                    d="M12 3C6.477 3 2 6.463 2 10.736c0 2.764 1.868 5.188 4.668 6.544-.153.553-.986 3.559-1.019 3.794 0 0-.02.167.088.232.108.065.235.015.235.015.31-.043 3.592-2.349 4.16-2.748.603.084 1.229.128 1.868.128 5.523 0 10-3.463 10-7.736S17.523 3 12 3Z"
                  />
                </svg>
                <span>카카오톡으로 계속하기</span>
              </button>
            </div>

            <p className="mt-5 pt-4 border-t border-white/10 text-xs text-[#94A8C7] text-center">
              첫 로그인 시 신규 웰컴 5,000 포인트가 자동 지급됩니다.
            </p>
          </div>
        ) : (
          <div>
            <div className="mb-5 pr-8">
              <p className="text-xs font-semibold text-[#A3FF12] mb-1">
                {providerLabel}
              </p>
              <h3 className="font-display text-xl font-bold text-white">
                내 계정 관리
              </h3>
              {user.email && (
                <p className="text-xs text-[#94A8C7] mt-0.5 truncate">
                  {user.email}
                </p>
              )}
            </div>

            <div className="bg-[#070D19] border border-white/10 rounded-xl p-4 mb-5 flex items-center justify-between tabular-nums">
              <div>
                <div className="text-xs text-[#94A8C7]">현재 멤버십</div>
                <div className="font-display text-base font-bold text-white mt-0.5">
                  {user.tier} ({Math.round(TIERS[user.tier].rate * 100)}% 적립)
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-[#94A8C7]">보유 포인트</div>
                <div className="font-display text-base font-extrabold text-[#A3FF12] mt-0.5">
                  {user.points.toLocaleString()} P
                </div>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label
                  htmlFor="auth-nickname"
                  className="block text-xs font-semibold text-[#CBD5E1] mb-1.5"
                >
                  게이머 닉네임
                </label>
                <input
                  id="auth-nickname"
                  type="text"
                  maxLength={50}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="닉네임을 입력하세요"
                  className="w-full bg-[#070D19] border border-white/15 focus:border-[#A3FF12] focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-console"
                  className="block text-xs font-semibold text-[#CBD5E1] mb-1.5"
                >
                  주력 콘솔 플랫폼
                </label>
                <select
                  id="auth-console"
                  value={consolePreference}
                  onChange={(e) => setConsolePreference(e.target.value)}
                  className="w-full bg-[#070D19] border border-white/15 focus:border-[#A3FF12] focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white"
                >
                  <option value="PS5 & Xbox 듀얼 유저">
                    PS5 &amp; Xbox Series X|S 듀얼 유저
                  </option>
                  <option value="PlayStation 5">PlayStation 5</option>
                  <option value="Xbox Series X|S">Xbox Series X|S</option>
                </select>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="submit"
                  className="flex-1 bg-[#A3FF12] hover:bg-[#B5FF3D] text-[#070D19] font-extrabold text-sm py-3 rounded-xl transition-colors cursor-pointer"
                >
                  프로필 저장
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center justify-center gap-1.5 border border-white/15 hover:border-rose-400 text-[#CBD5E1] hover:text-rose-300 font-bold text-sm px-4 py-3 rounded-xl transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>로그아웃</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
