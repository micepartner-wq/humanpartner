import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface GlobalErrorFallbackProps {
  error: Error;
  resetErrorBoundary: () => void;
}

export const GlobalErrorFallback: React.FC<GlobalErrorFallbackProps> = ({
  error,
  resetErrorBoundary,
}) => {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl bg-slate-50 p-8 text-center border border-slate-100">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-red-500">
        <AlertTriangle size={40} />
      </div>
      <h2 className="mb-3 text-2xl font-bold text-slate-800">
        일시적인 오류가 발생했습니다
      </h2>
      <p className="mb-8 max-w-md text-slate-600 leading-relaxed">
        현재 일부 데이터를 불러오는 중 일시적인 문제가 발생했습니다. 잠시 후 다시 시도하시거나 새로고침을 눌러주세요.
      </p>
      <button
        onClick={resetErrorBoundary}
        className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-8 py-3.5 font-semibold text-white transition-all hover:bg-slate-800 hover:shadow-lg active:scale-95"
      >
        <RefreshCw size={18} />
        화면 새로고침
      </button>
      
      {/* For developers / debugging only (hidden in strict prod if needed) */}
      {process.env.NODE_ENV !== 'production' && (
        <pre className="mt-8 max-w-2xl overflow-auto rounded-lg bg-slate-800 p-4 text-left text-xs text-slate-300 shadow-inner">
          {error.message}
        </pre>
      )}
    </div>
  );
};
