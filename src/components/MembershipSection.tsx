import { TIERS, TIER_ORDER } from '../data/storeData';
import type { TierKey, UserProfile } from '../types/store';

interface MembershipSectionProps {
  user: UserProfile;
  onOpenAuth: () => void;
}

const TIER_STYLES: Record<TierKey, string> = {
  BRONZE: 'text-[#FDBA74]',
  SILVER: 'text-[#CBD5E1]',
  GOLD: 'text-[#FACC15]',
  VIP: 'text-[#A3FF12]',
};

export function MembershipSection({
  user,
  onOpenAuth,
}: MembershipSectionProps) {
  const currentIdx = TIER_ORDER.indexOf(user.tier);
  const nextTierKey =
    currentIdx < TIER_ORDER.length - 1 ? TIER_ORDER[currentIdx + 1] : null;
  const nextTier = nextTierKey ? TIERS[nextTierKey] : null;
  const remainingSpend = nextTier
    ? Math.max(0, nextTier.minSpend - user.totalSpent)
    : 0;
  const isLoggedIn = user.provider !== null;

  return (
    <section
      id="membership"
      className="max-w-[1320px] mx-auto px-6 pb-16 scroll-mt-20"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            멤버십 등급 &amp; 포인트 적립
          </h2>
          <p className="text-sm text-[#94A8C7] mt-1">
            누적 구매 금액에 따라 등급이 자동 승급되며 결제 즉시 포인트가 적립됩니다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {isLoggedIn ? (
            <div className="text-sm text-[#CBD5E1] tabular-nums">
              <span className="font-bold text-white">{user.name}</span>
              <span className="mx-2 text-white/30">·</span>
              <span className={`font-bold ${TIER_STYLES[user.tier]}`}>
                {user.tier} ({Math.round(TIERS[user.tier].rate * 100)}%)
              </span>
              <span className="mx-2 text-white/30">·</span>
              <span className="font-bold text-[#A3FF12]">
                {user.points.toLocaleString()} P
              </span>
              {nextTier && (
                <>
                  <span className="mx-2 text-white/30">·</span>
                  <span className="text-xs text-[#94A8C7]">
                    {nextTier.name}까지 ₩{remainingSpend.toLocaleString()}
                  </span>
                </>
              )}
            </div>
          ) : (
            <div className="text-sm text-[#94A8C7]">
              Google 또는 카카오톡 로그인 시 5,000P 및 등급 적립 혜택이 적용됩니다.
            </div>
          )}

          <button
            type="button"
            onClick={onOpenAuth}
            className="border border-white/15 hover:border-[#A3FF12] text-[#F1F6FF] hover:text-[#A3FF12] text-xs font-bold px-4 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isLoggedIn ? '내 계정 관리' : 'Google · 카카오톡 로그인'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TIER_ORDER.map((tierKey) => {
          const tier = TIERS[tierKey];
          const isCurrent = isLoggedIn && user.tier === tier.name;

          return (
            <div
              key={tier.name}
              className={`rounded-xl p-5 bg-[#0E172A] transition-colors ${
                isCurrent
                  ? 'border-2 border-[#A3FF12]'
                  : 'border border-white/10'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span
                  className={`font-display text-sm font-extrabold tracking-wide ${TIER_STYLES[tier.name]}`}
                >
                  {tier.name}
                </span>
                {isCurrent && (
                  <span className="text-xs font-bold text-[#A3FF12]">
                    현재 내 등급
                  </span>
                )}
              </div>

              <div className="flex items-baseline justify-between mb-2">
                <span className="text-xs text-[#94A8C7]">적립률</span>
                <span className="font-display text-3xl font-black text-white tabular-nums">
                  {Math.round(tier.rate * 100)}%
                </span>
              </div>

              <p className="text-xs font-semibold text-[#CBD5E1] mb-1.5">
                {tier.minSpendLabel}
              </p>
              <p className="text-xs text-[#94A8C7] leading-relaxed">
                {tier.desc}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
