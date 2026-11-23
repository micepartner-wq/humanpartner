import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ChevronUp } from 'lucide-react';
import { siteBrand } from '../src/config/siteBrand';

export const FloatingQuoteButton: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // 300px 이상 스크롤 시 버튼 표시
      setIsVisible(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // 초기 마운트 시에도 한번 체크
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div 
      className={`fixed bottom-6 right-4 z-[90] flex flex-col items-end gap-3 transition-all duration-500 ease-out md:bottom-8 md:right-8 ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0 pointer-events-none'
      }`}
    >
      {/* 카카오톡 상담 버튼 */}
      <a
        href={siteBrand.footer.kakaoChatUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-[#fde500] shadow-[0_4px_20px_rgba(0,0,0,0.1)] transition-all hover:-translate-y-1 hover:shadow-lg md:h-[50px] md:w-[50px]"
        aria-label={siteBrand.footer.kakaoButtonAriaLabel}
      >
        <img
          src={siteBrand.footer.kakaoImagePath}
          alt={siteBrand.footer.kakaoButtonAriaLabel}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
        />
        {/* 모바일 툴팁 */}
        <span className="absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 md:hidden pointer-events-none">
          카카오톡 상담
        </span>
      </a>

      {/* 간편 견적 문의 버튼 */}
      <Link 
        to="/quote-request"
        className="group relative flex h-12 w-12 items-center justify-center rounded-full bg-[#001e45] text-white shadow-[0_8px_30px_rgba(0,30,69,0.3)] transition-all hover:-translate-y-1 hover:bg-[#002b63] hover:shadow-[0_12px_40px_rgba(0,30,69,0.4)] md:h-[50px] md:w-auto md:px-6"
      >
        <FileText size={20} className="md:mr-2" />
        <span className="hidden text-[14px] font-semibold tracking-[0.01em] md:block">
          빠른 견적 문의
        </span>
        
        {/* 모바일 툴팁 (아이콘만 보일 때 hover 하면 표시) */}
        <span className="absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 md:hidden pointer-events-none">
          견적 문의하기
        </span>
        
        {/* Notification Ping dot */}
        <span className="absolute right-0 top-0 flex h-4 w-4 -translate-y-1/4 translate-x-1/4">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75"></span>
          <span className="relative inline-flex h-4 w-4 rounded-full bg-teal-500 border-2 border-white"></span>
        </span>
      </Link>

      {/* 위로 가기 버튼 */}
      <button 
        onClick={scrollToTop}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-600 shadow-[0_4px_20px_rgba(0,0,0,0.1)] border border-slate-100 transition-all hover:bg-slate-50 hover:-translate-y-1 hover:text-[#001e45] md:h-[50px] md:w-[50px]"
        aria-label="맨 위로 가기"
      >
        <ChevronUp size={24} />
      </button>
    </div>
  );
};
