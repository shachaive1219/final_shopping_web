import { Check, Copy, Download, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { LibraryItem } from '../types/store';

interface LibraryVaultProps {
  items: LibraryItem[];
  onCopyKey: (key: string) => void;
  onNotify: (message: string) => void;
}

type DownloadStatus = 'idle' | 'downloading' | 'ready';

interface DownloadProgressState {
  status: DownloadStatus;
  percent: number;
}

export function LibraryVault({
  items,
  onCopyKey,
  onNotify,
}: LibraryVaultProps) {
  const [downloads, setDownloads] = useState<
    Record<number, DownloadProgressState>
  >({});
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const timersRef = useRef<Record<number, number>>({});

  useEffect(() => {
    const activeTimers = timersRef.current;
    return () => {
      Object.values(activeTimers).forEach((timerId) => {
        window.clearInterval(timerId);
      });
    };
  }, []);

  const handleCopy = (item: LibraryItem) => {
    onCopyKey(item.key);
    setCopiedId(item.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === item.id ? null : prev));
    }, 1800);
  };

  const handleDownloadOrPlay = (item: LibraryItem) => {
    const current = downloads[item.id];
    if (current?.status === 'downloading') return;

    if (current?.status === 'ready') {
      onNotify(`[${item.title}] 런처를 통해 게임을 실행합니다.`);
      return;
    }

    setDownloads((prev) => ({
      ...prev,
      [item.id]: { status: 'downloading', percent: 10 },
    }));

    const timer = window.setInterval(() => {
      setDownloads((prev) => {
        const entry = prev[item.id];
        if (!entry) return prev;
        const nextPercent = Math.min(100, entry.percent + 18);
        if (nextPercent >= 100) {
          window.clearInterval(timersRef.current[item.id]);
          delete timersRef.current[item.id];
          onNotify(
            `[${item.title}] 설치가 완료되어 즉시 실행할 수 있습니다.`
          );
          return {
            ...prev,
            [item.id]: { status: 'ready', percent: 100 },
          };
        }
        return {
          ...prev,
          [item.id]: { status: 'downloading', percent: nextPercent },
        };
      });
    }, 240);

    timersRef.current[item.id] = timer;
  };

  return (
    <section
      id="library"
      className="max-w-[1320px] mx-auto px-6 pb-20 scroll-mt-20"
    >
      <div className="border-t border-white/10 pt-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              즉시 플레이 &amp; 다운로드 보관함
            </h2>
            <p className="text-sm text-[#94A8C7] mt-1">
              결제가 완료된 타이틀은 대기 시간 없이 리딤 코드 확인 및 다이렉트 설치가 가능합니다.
            </p>
          </div>
          <span className="text-sm font-semibold text-[#A3FF12] tabular-nums">
            보유 타이틀 {items.length}개
          </span>
        </div>

        {items.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#0E172A] p-10 text-center text-sm text-[#94A8C7]">
            아직 구매한 타이틀이 없습니다. 스토어에서 게임을 결제하면 이곳에서 즉시 코드를 확인할 수 있습니다.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((item) => {
              const dl = downloads[item.id] || {
                status: 'idle' as DownloadStatus,
                percent: 0,
              };
              const isCopied = copiedId === item.id;
              const platformLabel =
                item.platform === 'PS5' ? 'PlayStation 5' : 'Xbox Series X|S';

              return (
                <div
                  key={`${item.id}-${item.key}`}
                  className="bg-[#0E172A] border border-white/10 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-1.5">
                      <h3 className="font-display text-lg font-bold text-white leading-snug">
                        {item.title}
                      </h3>
                      <span className="text-xs font-semibold text-[#A3FF12] whitespace-nowrap shrink-0">
                        {item.purchasedAt}
                      </span>
                    </div>

                    <div className="text-xs text-[#94A8C7] mb-4 tabular-nums">
                      <span>{platformLabel}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>용량 {item.size}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2 bg-[#070D19] border border-white/10 rounded-lg px-3.5 py-2.5">
                      <code className="font-mono-code text-xs text-[#A3FF12] tracking-wider truncate">
                        {item.key}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy(item)}
                        aria-label={`${item.title} 리딤 코드 복사`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#CBD5E1] hover:text-white shrink-0 cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#A3FF12]" />
                            <span>복사됨</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>복사</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {dl.status === 'downloading' && (
                      <div className="w-full h-1.5 bg-[#13203B] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#007FFF] to-[#A3FF12] transition-all duration-200"
                          style={{ width: `${dl.percent}%` }}
                        />
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={dl.status === 'downloading'}
                      onClick={() => handleDownloadOrPlay(item)}
                      className={`w-full inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-bold px-4 py-2.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                        dl.status === 'ready'
                          ? 'bg-[#A3FF12] hover:bg-[#B5FF3D] text-[#070D19]'
                          : dl.status === 'downloading'
                          ? 'bg-[#13203B] text-[#94A8C7] cursor-wait'
                          : 'bg-[#007FFF] hover:bg-[#1A8CFF] text-white'
                      }`}
                    >
                      {dl.status === 'ready' ? (
                        <>
                          <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                          <span>설치 완료 · 지금 바로 플레이</span>
                        </>
                      ) : dl.status === 'downloading' ? (
                        <span>다운로드 중... {dl.percent}%</span>
                      ) : (
                        <>
                          <Download className="w-4 h-4" aria-hidden="true" />
                          <span>즉시 다운로드 및 런처 실행</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
