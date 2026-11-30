import { Search } from 'lucide-react';
import { useState } from 'react';
import { TIERS } from '../data/storeData';
import type { Game, Platform, TierKey } from '../types/store';
import { ResilientImage } from './ResilientImage';

interface GameCatalogProps {
  games: Game[];
  userTier: TierKey;
  ownedIds: number[];
  onAddToCart: (game: Game) => void;
  onQuickBuy: (game: Game) => void;
  onSelectGame: (game: Game) => void;
  onGoToLibrary: () => void;
}

type FilterPlatform = 'ALL' | Platform;

export function GameCatalog({
  games,
  userTier,
  ownedIds,
  onAddToCart,
  onQuickBuy,
  onSelectGame,
  onGoToLibrary,
}: GameCatalogProps) {
  const [platformFilter, setPlatformFilter] = useState<FilterPlatform>('ALL');
  const [query, setQuery] = useState('');

  const earnRate = TIERS[userTier].rate;
  const normalizedQuery = query.trim().toLowerCase();

  const filteredGames = games.filter((g) => {
    const matchesPlatform =
      platformFilter === 'ALL' || g.platforms.includes(platformFilter);
    const matchesQuery =
      !normalizedQuery ||
      g.title.toLowerCase().includes(normalizedQuery) ||
      g.genre.toLowerCase().includes(normalizedQuery) ||
      g.developer.toLowerCase().includes(normalizedQuery);
    return matchesPlatform && matchesQuery;
  });

  const filterOptions: { key: FilterPlatform; label: string }[] = [
    { key: 'ALL', label: `전체 게임 (${games.length})` },
    {
      key: 'PS5',
      label: `PlayStation 5 (${games.filter((g) => g.platforms.includes('PS5')).length})`,
    },
    {
      key: 'XBOX',
      label: `Xbox Series X|S (${games.filter((g) => g.platforms.includes('XBOX')).length})`,
    },
  ];

  return (
    <section
      id="store"
      className="max-w-[1320px] mx-auto px-6 pb-16 scroll-mt-20"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            PlayStation &amp; Xbox 디지털 스토어
          </h2>
          <p className="text-sm text-[#94A8C7] mt-1">
            결제 즉시 활성화 코드가 발급되며 다이렉트 다운로드가 활성화됩니다.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div
          className="inline-flex items-center gap-1 p-1 bg-[#0E172A] border border-white/10 rounded-lg w-fit overflow-x-auto max-w-full"
          role="tablist"
          aria-label="콘솔 플랫폼 필터"
        >
          {filterOptions.map((opt) => {
            const active = platformFilter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPlatformFilter(opt.key)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#007FFF] text-white'
                    : 'text-[#94A8C7] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-[#94A8C7] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="게임 타이틀, 장르 검색..."
            aria-label="게임 타이틀 또는 장르 검색"
            className="w-full bg-[#0E172A] border border-white/10 focus:border-[#A3FF12] focus:outline-none rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#64748B]"
          />
        </div>
      </div>

      {filteredGames.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#0E172A] py-16 px-6 text-center">
          <p className="text-base font-semibold text-white mb-2">
            검색 조건에 일치하는 타이틀이 없습니다.
          </p>
          <p className="text-sm text-[#94A8C7] mb-5">
            검색어나 플랫폼 필터를 초기화하여 전체 라인업을 확인해보세요.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setPlatformFilter('ALL');
            }}
            className="bg-[#007FFF] hover:bg-[#1A8CFF] text-white text-sm font-bold px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            필터 초기화
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {filteredGames.map((game) => {
            const earnPoints = Math.floor(game.price * earnRate);
            const isOwned = ownedIds.includes(game.id);
            const platformText = game.platforms
              .map((p) => (p === 'PS5' ? 'PS5' : 'Xbox Series X|S'))
              .join(' · ');

            return (
              <article
                key={game.id}
                className="group bg-[#0E172A] border border-white/10 hover:border-[#A3FF12]/70 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5"
              >
                <button
                  type="button"
                  onClick={() => onSelectGame(game)}
                  aria-label={`${game.title} 상세 보기`}
                  className="relative aspect-[4/5] w-full bg-[#070D19] overflow-hidden cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[#A3FF12]"
                >
                  <ResilientImage
                    src={game.cardImg}
                    alt={game.title}
                    fallbackTitle={game.title}
                    className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0E172A] via-[#0E172A]/40 to-transparent pointer-events-none" />
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#94A8C7] mb-1.5">
                      <span className="text-[#60A5FA] font-semibold">
                        {game.genre}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{platformText}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{game.size}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectGame(game)}
                      className="text-left cursor-pointer group/title"
                    >
                      <h3 className="font-display text-xl font-bold text-white group-hover/title:text-[#A3FF12] transition-colors">
                        {game.title}
                      </h3>
                    </button>

                    <p className="text-xs text-[#94A8C7] mt-1.5 line-clamp-2 leading-relaxed">
                      {game.tagline}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-display text-lg font-extrabold text-white tabular-nums">
                        ₩{game.price.toLocaleString()}
                      </div>
                      <div className="text-xs font-semibold text-[#A3FF12] tabular-nums">
                        +{earnPoints.toLocaleString()} P ({userTier})
                      </div>
                    </div>

                    {isOwned ? (
                      <button
                        type="button"
                        onClick={onGoToLibrary}
                        className="border border-white/20 hover:border-[#A3FF12] text-[#F1F6FF] hover:text-[#A3FF12] text-xs font-bold px-3.5 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        보유 중 · 플레이
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onAddToCart(game)}
                          className="bg-[#13203B] hover:bg-[#007FFF] border border-white/10 hover:border-[#007FFF] text-white text-xs font-bold px-3.5 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          담기
                        </button>
                        <button
                          type="button"
                          onClick={() => onQuickBuy(game)}
                          className="bg-[#A3FF12] hover:bg-[#B5FF3D] text-[#070D19] text-xs font-bold px-3.5 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          즉시결제
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
