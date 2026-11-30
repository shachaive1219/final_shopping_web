import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import type { Game } from '../types/store';
import { ResilientImage } from './ResilientImage';

interface HeroCarouselProps {
  slides: Game[];
  ownedIds: number[];
  onQuickBuy: (game: Game) => void;
  onAddToCart: (game: Game) => void;
  onGoToLibrary: () => void;
}

export function HeroCarousel({
  slides,
  ownedIds,
  onQuickBuy,
  onAddToCart,
  onGoToLibrary,
}: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isPaused || prefersReduced || slides.length <= 1) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5500);

    return () => window.clearInterval(timer);
  }, [isPaused, slides.length]);

  const moveSlide = (step: number) => {
    setActiveIndex((prev) => (prev + step + slides.length) % slides.length);
  };

  if (slides.length === 0) return null;

  return (
    <section
      id="top"
      aria-label="추천 타이틀"
      className="max-w-[1320px] mx-auto px-6 pt-6 pb-10"
    >
      <div
        className="relative h-[430px] sm:h-[480px] lg:h-[520px] rounded-2xl overflow-hidden border border-white/10 bg-[#0E172A] shadow-2xl"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {slides.map((game, index) => {
          const isActive = index === activeIndex;
          const isOwned = ownedIds.includes(game.id);

          return (
            <div
              key={game.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-all duration-500 ease-out ${
                isActive
                  ? 'opacity-100 scale-100 pointer-events-auto z-10'
                  : 'opacity-0 scale-[1.02] pointer-events-none z-0'
              }`}
            >
              <ResilientImage
                src={game.heroImg || game.cardImg}
                alt={game.title}
                fallbackTitle={game.title}
                className="w-full h-full object-cover object-center"
              />

              <div className="absolute inset-0 bg-gradient-to-r from-[#070D19] via-[#070D19]/80 to-[#070D19]/10" />

              <div className="absolute inset-0 flex flex-col justify-center px-7 sm:px-12 lg:px-16 max-w-2xl">
                <p className="text-xs sm:text-sm font-semibold text-[#A3FF12] mb-3 tracking-wide">
                  {game.heroKicker || game.genre}
                </p>

                <h1 className="font-display text-3xl sm:text-5xl font-black text-white leading-[1.1] tracking-tight mb-4 [text-wrap:balance]">
                  {game.title}
                </h1>

                <p className="text-sm sm:text-base text-[#D2E2FA] leading-relaxed mb-7 max-w-lg">
                  {game.heroDescription || game.description}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-display text-2xl font-extrabold text-[#A3FF12] tabular-nums mr-2">
                    ₩{game.price.toLocaleString()}
                  </span>

                  {isOwned ? (
                    <button
                      type="button"
                      onClick={onGoToLibrary}
                      className="inline-flex items-center gap-2 bg-[#A3FF12] hover:bg-[#B5FF3D] text-[#070D19] font-bold text-sm px-5 py-3 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      보유 중 · 보관함 이동
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onQuickBuy(game)}
                        className="inline-flex items-center gap-1.5 bg-[#A3FF12] hover:bg-[#B5FF3D] text-[#070D19] font-bold text-sm px-5 py-3 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3FF12]"
                      >
                        <Zap className="w-4 h-4 fill-current" aria-hidden="true" />
                        <span>즉시 결제 &amp; 다운로드</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddToCart(game)}
                        className="inline-flex items-center bg-[#007FFF] hover:bg-[#1A8CFF] text-white font-bold text-sm px-5 py-3 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007FFF]"
                      >
                        장바구니 담기
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        <button
          type="button"
          onClick={() => moveSlide(-1)}
          aria-label="이전 추천 게임"
          className="hidden sm:grid place-items-center absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#070D19]/75 hover:bg-[#007FFF] border border-white/15 text-white transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => moveSlide(1)}
          aria-label="다음 추천 게임"
          className="hidden sm:grid place-items-center absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#070D19]/75 hover:bg-[#007FFF] border border-white/15 text-white transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" aria-hidden="true" />
        </button>

        <div
          className="absolute bottom-5 left-7 sm:left-12 lg:left-16 z-20 flex items-center gap-2.5"
          role="tablist"
          aria-label="추천 타이틀 슬라이드 선택"
        >
          {slides.map((game, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={game.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`${game.title} 보기`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  active
                    ? 'w-11 bg-[#A3FF12]'
                    : 'w-7 bg-white/30 hover:bg-white/55'
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
