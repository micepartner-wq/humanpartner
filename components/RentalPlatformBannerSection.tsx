import React from 'react';
import { ExternalLink } from 'lucide-react';
import { Container } from './ui/Container';
import { Reveal } from './ui/Reveal';
import { sitePlatforms } from '../src/config/siteBrand';

const withUtm = (url: string, campaign: string) =>
  `${url}${url.includes('?') ? '&' : '?'}utm_source=humanpartner&utm_medium=home_banner&utm_campaign=${campaign}`;

export const RentalPlatformBannerSection: React.FC = () => {
  return (
    <section aria-label="휴먼파트너 운영 플랫폼" className="bg-white py-16 md:py-24">
      <Container>
        <Reveal className="mb-10 text-center md:mb-14">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#001e45]/60">OUR PLATFORMS</p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#001e45] md:text-4xl">
            휴먼파트너가 운영하는 두 개의 플랫폼
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-black/60 md:text-base">
            업무 공간에는 렌탈어때, 행사 현장에는 행사어때. 필요한 물품은 전부 준비되어 있습니다.
          </p>
        </Reveal>

        <div className="grid gap-5 md:grid-cols-2 md:gap-6">
          {/* 렌탈어때 */}
          <Reveal className="flex">
          <a
            href={withUtm(sitePlatforms.rental.url, 'rental')}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex min-h-[320px] w-full overflow-hidden rounded-2xl md:min-h-[420px]"
          >
            <img
              src="/rentalpartner.jpg"
              alt="렌탈어때 B2B 렌탈 플랫폼"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-[#001e45]/80 mix-blend-multiply" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#001e45] via-transparent to-transparent opacity-80" />
            <div className="relative z-10 flex w-full flex-col justify-end p-7 text-white md:p-10">
              <span className="text-xs font-semibold tracking-[0.2em] text-white/70">OFFICE &amp; IT RENTAL</span>
              <h3 className="mt-2 text-3xl font-bold md:text-4xl">{sitePlatforms.rental.name}</h3>
              <p className="mt-2 text-sm text-white/80 md:text-base">{sitePlatforms.rental.tagline}</p>
              <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/30 bg-white/5 px-5 py-2 text-sm font-medium backdrop-blur-sm transition-all group-hover:bg-white/15">
                바로가기
                <ExternalLink size={16} />
              </span>
            </div>
          </a>
          </Reveal>

          {/* 행사어때 */}
          <Reveal delay={150} className="flex">
          <a
            href={withUtm(sitePlatforms.event.url, 'event')}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex min-h-[320px] w-full overflow-hidden rounded-2xl md:min-h-[420px]"
          >
            <img
              src="/miceday-partner.jpg"
              alt="행사어때 행사·전시·팝업 렌탈 플랫폼"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-[#001e45]/85 mix-blend-multiply" />
            <div className="absolute inset-0 bg-black/5" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#001e45] via-transparent to-transparent opacity-80" />
            <div className="relative z-10 flex w-full flex-col justify-end p-7 text-white md:p-10">
              <span className="text-xs font-semibold tracking-[0.2em] text-white/70">EVENT &amp; EXHIBITION RENTAL</span>
              <h3 className="mt-2 text-3xl font-bold md:text-4xl">{sitePlatforms.event.name}</h3>
              <p className="mt-2 text-sm text-white/80 md:text-base">{sitePlatforms.event.tagline}</p>
              <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/30 bg-white/5 px-5 py-2 text-sm font-medium backdrop-blur-sm transition-all group-hover:bg-white/15">
                바로가기
                <ExternalLink size={16} />
              </span>
            </div>
          </a>
          </Reveal>
        </div>
      </Container>
    </section>
  );
};
