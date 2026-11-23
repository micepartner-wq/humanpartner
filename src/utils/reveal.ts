export type RevealVariant = 'fade-up' | 'fade-right' | 'zoom-in';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * 요소가 화면에 들어올 때 등장 효과를 준다.
 * - 서버/최초 HTML에는 숨김 클래스가 없고, 브라우저에서 마운트된 뒤에만 숨겼다가 보여준다(검색 노출 보호).
 * - 이미 화면 안에 있거나 '동작 줄이기' 설정이면 효과 없이 바로 표시한다.
 * - 반환값은 정리(cleanup) 함수.
 */
export const attachReveal = (
  el: HTMLElement,
  variant: RevealVariant = 'fade-up',
  delayMs = 0,
  onShow?: () => void,
  playIfVisible = false,
): (() => void) => {
  if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
    onShow?.();
    return () => {};
  }

  const rect = el.getBoundingClientRect();
  const alreadyVisible = rect.top < window.innerHeight * 0.95 && rect.bottom > 0;
  if (alreadyVisible && !playIfVisible) {
    onShow?.();
    return () => {};
  }

  const classes = ['reveal', `reveal-${variant}`];
  el.classList.add(...classes, 'reveal-hidden');
  el.style.transitionDelay = `${delayMs}ms`;

  let timer: number | undefined;
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      // 첫 화면에서 바로 재생할 때는 숨김 상태가 먼저 그려진 뒤 풀어야 전환이 보인다.
      const startDelay = alreadyVisible ? 80 : 0;
      timer = window.setTimeout(() => {
        el.classList.remove('reveal-hidden');
        onShow?.();
        // 지연값이 남아 있으면 이후 hover 등 다른 전환까지 늦어지므로 끝난 뒤 제거
        timer = window.setTimeout(() => {
          el.style.transitionDelay = '';
          el.classList.remove(...classes);
        }, 1000 + delayMs);
      }, startDelay);
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
  );
  observer.observe(el);

  return () => {
    observer.disconnect();
    if (timer) window.clearTimeout(timer);
    el.classList.remove(...classes, 'reveal-hidden');
    el.style.transitionDelay = '';
  };
};

/** "1,000+", "99%" 같은 숫자 문구를 0부터 올려서 보여준다. 숫자로 시작하지 않으면(예: B2B) 아무것도 하지 않는다. */
export const countUp = (el: HTMLElement, durationMs = 1400) => {
  const original = el.textContent || '';
  const match = original.match(/^([^A-Za-z\d]*)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!match || prefersReducedMotion()) return;

  const [, prefix, numberText, suffix] = match;
  const target = parseFloat(numberText.replace(/,/g, ''));
  if (!Number.isFinite(target)) return;

  const decimals = (numberText.split('.')[1] || '').length;
  const useComma = numberText.includes(',');
  const format = (value: number) =>
    useComma
      ? value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      : value.toFixed(decimals);

  const start = performance.now();
  const tick = (now: number) => {
    const progress = Math.min(1, (now - start) / durationMs);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = `${prefix}${format(target * eased)}${suffix}`;
    if (progress < 1) {
      window.requestAnimationFrame(tick);
    } else {
      el.textContent = original;
    }
  };
  el.textContent = `${prefix}${format(0)}${suffix}`;
  window.requestAnimationFrame(tick);
};
