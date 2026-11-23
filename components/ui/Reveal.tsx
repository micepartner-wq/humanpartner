import React, { useEffect, useRef } from 'react';
import { attachReveal, type RevealVariant } from '../../src/utils/reveal';

interface RevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  /** 순차 등장용 지연(ms) */
  delay?: number;
  className?: string;
  /** 첫 화면에 이미 보이는 요소도 로드 직후 등장 효과를 재생한다 */
  playOnLoad?: boolean;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  variant = 'fade-up',
  delay = 0,
  className,
  playOnLoad = false,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return undefined;
    return attachReveal(ref.current, variant, delay, undefined, playOnLoad);
  }, [variant, delay, playOnLoad]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};
