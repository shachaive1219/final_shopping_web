import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import type { AuthProviderType } from '../types/store';

interface HeaderProps {
  cartCount: number;
  libraryCount: number;
  authProvider: AuthProviderType;
  userName: string;
  onOpenCart: () => void;
  onOpenAuth: () => void;
}

export function Header({
  cartCount,
  libraryCount,
  authProvider,
  userName,
  onOpenCart,
  onOpenAuth,
}: HeaderProps) {
  const [showNotice, setShowNotice] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const accountLabel = authProvider ? `내 계정 (${userName})` : '내 계정 · 로그인';

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <>
      {showNotice && (
        <div className="bg-[#0059B3] text-white text-xs font-medium py-1.5 px-4 flex items-center justify-center relative">
          <p className="text-center pr-6 truncate">
            결제 완료 즉시 디지털 라이선스 키 발급 및 PS5 · Xbox Series X|S 다이렉트 다운로드 지원
          </p>
          <button
            type="button"
            onClick={() => setShowNotice(false)}
            aria-label="공지 배너 닫기"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#070D19]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 md:gap-8">
          <a
            href="#top"
            onClick={closeMobileMenu}
            className="font-display text-xl font-black tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#A3FF12] rounded"
          >
            AZURE<span className="text-[#A3FF12]">NEX</span>
          </a>

          <nav
            aria-label="주요 메뉴"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#94A8C7]"
          >
            <a
              href="#store"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-1"
            >
              스토어
            </a>
            <a
              href="#membership"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-1"
            >
              등급 혜택
            </a>
            <a
              href="#library"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-1 tabular-nums"
            >
              보관함 ({libraryCount})
            </a>
            <button
              type="button"
              onClick={onOpenAuth}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer max-w-[180px] truncate"
            >
              {accountLabel}
            </button>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 bg-[#A3FF12] hover:bg-[#B5FF3D] text-[#070D19] font-bold text-xs sm:text-sm px-3.5 sm:px-4 py-2.5 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 tabular-nums cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3FF12]"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>장바구니 ({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={isMobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/15 bg-[#0E172A] text-white hover:border-[#A3FF12] transition-colors cursor-pointer"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <nav
            id="mobile-nav-menu"
            aria-label="모바일 메뉴"
            className="md:hidden border-t border-white/10 bg-[#0B1324] px-4 py-3 space-y-1"
          >
            <a
              href="#store"
              onClick={closeMobileMenu}
              className="flex items-center justify-between min-h-[44px] px-3 rounded-lg text-sm font-semibold text-[#F1F6FF] hover:bg-[#13203B] transition-colors"
            >
              <span>스토어</span>
            </a>
            <a
              href="#membership"
              onClick={closeMobileMenu}
              className="flex items-center justify-between min-h-[44px] px-3 rounded-lg text-sm font-semibold text-[#F1F6FF] hover:bg-[#13203B] transition-colors"
            >
              <span>등급 혜택</span>
            </a>
            <a
              href="#library"
              onClick={closeMobileMenu}
              className="flex items-center justify-between min-h-[44px] px-3 rounded-lg text-sm font-semibold text-[#F1F6FF] hover:bg-[#13203B] transition-colors tabular-nums"
            >
              <span>보관함</span>
              <span className="text-xs text-[#A3FF12] font-bold">
                {libraryCount}개
              </span>
            </a>
            <button
              type="button"
              onClick={() => {
                closeMobileMenu();
                onOpenAuth();
              }}
              className="w-full flex items-center justify-between min-h-[44px] px-3 rounded-lg text-sm font-semibold text-[#F1F6FF] hover:bg-[#13203B] transition-colors text-left cursor-pointer"
            >
              <span>내 계정</span>
              <span className="text-xs font-semibold text-[#60A5FA] truncate max-w-[160px]">
                {authProvider ? userName : 'Google · 카카오톡 로그인'}
              </span>
            </button>
          </nav>
        )}
      </header>
    </>
  );
}
