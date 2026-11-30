import { X, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TIERS } from '../data/storeData';
import type { Game, Platform, TierKey } from '../types/store';
import { ResilientImage } from './ResilientImage';

interface GameDetailModalProps {
  game: Game | null;
  userTier: TierKey;
  isOwned: boolean;
  onClose: () => void;
  onAddToCart: (game: Game, platform: Platform) => void;
  onQuickBuy: (game: Game, platform: Platform) => void;
  onGoToLibrary: () => void;
}

export function GameDetailModal({
  game,
  userTier,
  isOwned,
  onClose,
  onAddToCart,
  onQuickBuy,
  onGoToLibrary,
}: GameDetailModalProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>('PS5');

  useEffect(() => {
    if (game) {
      setSelectedPlatform(game.platforms[0]);
    }
  }, [game]);

  useEffect(() => {
    if (!game) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [game, onClose]);

  if (!game) return null;

  const earnPoints = Math.floor(game.price * TIERS[userTier].rate);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center p-4 bg-[#030710]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${game.title} 상세 정보`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-[#0E172A] border border-white/15 rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 sm:grid-cols-5">
        <div className="sm:col-span-2 bg-[#070D19] aspect-[4/5] sm:aspect-auto">
          <ResilientImage
            src={game.cardImg}
            alt={game.title}
            fallbackTitle={game.title}
            className="w-full h-full object-cover object-top"
          />
        </div>

        <div className="sm:col-span-3 p-6 flex flex-col justify-between gap-6 relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="상세 창 닫기"
            className="absolute top-4 right-4 p-1.5 text-[#94A8C7] hover:text-white rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>

          <div>
            <div className="text-xs text-[#60A5FA] font-semibold mb-1.5 pr-8">
              {game.genre} · {game.developer} · {game.releaseYear}
            </div>
            <h3 className="font-display text-2xl font-extrabold text-white mb-3 pr-6">
              {game.title}
            </h3>
            <p className="text-sm text-[#CBD5E1] leading-relaxed mb-5">
              {game.description}
            </p>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-[#94A8C7]">에디션</span>
                <span className="font-semibold text-white">{game.edition}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-[#94A8C7]">설치 용량</span>
                <span className="font-semibold text-white tabular-nums">
                  {game.size}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/10">
                <span className="text-[#94A8C7]">플랫폼 선택</span>
                <div className="flex gap-1.5">
                  {game.platforms.map((p) => {
                    const active = selectedPlatform === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setSelectedPlatform(p)}
                        className={`px-2.5 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#007FFF] text-white'
                            : 'bg-[#070D19] text-[#94A8C7] border border-white/15 hover:text-white'
                        }`}
                      >
                        {p === 'PS5' ? 'PS5' : 'Xbox Series X|S'}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-baseline justify-between tabular-nums">
              <span className="font-display text-2xl font-black text-white">
                ₩{game.price.toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-[#A3FF12]">
                +{earnPoints.toLocaleString()} P 적립 ({userTier})
              </span>
            </div>

            {isOwned ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToLibrary();
                }}
                className="w-full bg-[#A3FF12] hover:bg-[#B5FF3D] text-[#070D19] font-extrabold text-sm py-3 rounded-xl transition-colors cursor-pointer"
              >
                보유 중인 타이틀 · 보관함에서 플레이
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(game, selectedPlatform);
                    onClose();
                  }}
                  className="bg-[#13203B] hover:bg-[#007FFF] border border-white/15 text-white font-bold text-sm py-3 rounded-xl transition-colors cursor-pointer"
                >
                  장바구니 담기
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onQuickBuy(game, selectedPlatform);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 bg-[#A3FF12] hover:bg-[#B5FF3D] text-[#070D19] font-extrabold text-sm py-3 rounded-xl transition-colors cursor-pointer"
                >
                  <Zap className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>즉시결제</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
