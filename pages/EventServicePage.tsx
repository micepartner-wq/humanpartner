import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Armchair, Building2, Check, ChevronDown, ClipboardList, ExternalLink, FileSignature, MapPin, MessageSquare, PartyPopper, Settings2, ShieldCheck, Users, Wrench } from 'lucide-react';
import { Seo } from '../components/Seo';
import { Container } from '../components/ui/Container';
import { Reveal } from '../components/ui/Reveal';
import { sitePlatforms } from '../src/config/siteBrand';
import { getEventPageContent } from '../src/api/eventContentApi';
import { getPublicCasesData, type PublicCaseSummary } from '../src/api/publicDataApi';
import { defaultEventPageContent, type EventPageContent } from '../src/data/eventPageContent';
import { buildBreadcrumbStructuredData, buildSeoTitle, toAbsoluteUrl } from '../src/utils/seo';
import './EventServicePage.css';

const PAGE_DESCRIPTION = '장소 섭외부터 기획, 물품 대여, 현장 운영까지. 휴먼파트너의 행사 기획·운영 브랜드 행사어때를 만나보세요.';
const visuals = [
  // Photo: level17 / Pixabay, https://pixabay.com/photos/meeting-room-training-classroom-614449/
  { image: '/events/hotel-meeting.jpg', alt: '사람 없이 스크린과 회의용 테이블, 좌석이 정돈된 차분한 회의실', icon: MapPin, label: 'PLAN & OPERATE' },
  { image: '/events/event.jpg', alt: '조명과 장비가 갖춰진 행사장', icon: Armchair, label: 'SPACE & EQUIPMENT' },
  { image: '/events/catering.jpg', alt: '행사를 위해 준비된 케이터링', icon: ClipboardList, label: 'DESIGN & CATERING' },
];
const strengths = [
  { icon: Users, title: '1:1 전담 디렉팅', description: '상담부터 현장까지, 하나의 소통 창구' },
  { icon: ShieldCheck, title: '명확한 항목별 견적', description: '필요한 항목과 포함 범위를 꼼꼼하게' },
  { icon: Wrench, title: '준비부터 마무리까지', description: '기획·설치·운영을 연결하는 통합 관리' },
  { icon: Building2, title: 'MICE 네트워크', description: '대전·충청 MICE 얼라이언스 회원사' },
];
const processSteps = [
  { icon: MessageSquare, title: '상담', description: '목적·일정·예산을 함께 정리합니다.' },
  { icon: FileSignature, title: '기획 · 견적', description: '공간과 프로그램, 필요한 항목을 제안합니다.' },
  { icon: Settings2, title: '준비 · 설치', description: '물품 반입부터 리허설까지 준비합니다.' },
  { icon: PartyPopper, title: '운영 · 철수', description: '현장 진행과 행사 후 마무리를 함께합니다.' },
];
const EventSiteLink = () => (
  <a href={sitePlatforms.event.url} target="_blank" rel="noopener noreferrer" className="event-link">
    행사어때 사이트 바로가기 <ExternalLink size={17} aria-hidden="true" /><span className="sr-only"> (새 창)</span>
  </a>
);

export const EventServicePage: React.FC = () => {
  const [content, setContent] = useState<EventPageContent>(defaultEventPageContent);
  const [cases, setCases] = useState<PublicCaseSummary[]>([]);
  const { hero, pillars, eventTypes, cta } = content;
  useEffect(() => {
    let mounted = true;
    getEventPageContent().then((loaded) => { if (mounted) setContent(loaded); })
      .catch((error) => console.error('Failed to load event page content:', error));
    getPublicCasesData().then((loaded) => {
      if (mounted) setCases(loaded.cases.filter((item) => item.is_active && item.category?.trim() === '행사' && item.image_url && item.id).slice(0, 3));
    }).catch((error) => console.error('Failed to load event cases:', error));
    return () => { mounted = false; };
  }, []);

  return (
    <main className="event-page">
      <Seo title={buildSeoTitle('행사어때')} description={PAGE_DESCRIPTION} canonicalPath="/events" structuredData={[
        buildBreadcrumbStructuredData([{ name: '홈', path: '/' }, { name: '행사어때', path: '/events' }]),
        { '@context': 'https://schema.org', '@type': 'Service', name: '행사어때 행사 대행 및 물품 대여', serviceType: '행사 기획·운영·장소 대행, 행사 물품 대여', description: PAGE_DESCRIPTION, url: toAbsoluteUrl('/events'), provider: { '@type': 'Organization', name: '휴먼파트너', url: toAbsoluteUrl('/') }, brand: { '@type': 'Brand', name: sitePlatforms.event.name, url: sitePlatforms.event.url }, areaServed: ['대전', '충청'] },
      ]} />
      <section className="event-hero">
        <img className="event-hero-image" src={hero.imageUrl} alt="" fetchPriority="high" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/company/service-02.png'; }} />
        <div className="event-hero-shade" />
        <Container className="relative z-10">
          <div className="event-hero-copy">
            <p className="event-brand-label">휴먼파트너의 행사 기획·운영 브랜드</p>
            <h1>{hero.title}</h1>
            <p className="event-hero-description">{hero.description}</p>
            <div className="event-hero-actions"><EventSiteLink /><a className="event-text-link" href="#event-services">서비스 살펴보기 <ChevronDown size={17} aria-hidden="true" /></a></div>
          </div>
          <div className="event-hero-caption"><span>기획부터 현장까지</span><span>하나의 파트너, 행사어때</span></div>
        </Container>
      </section>

      <section id="event-services" className="event-section">
        <Container>
          <Reveal className="event-section-heading"><div><p className="event-eyebrow">OUR SERVICES</p><h2>필요한 만큼 맡기고,<br />행사에 집중하세요.</h2></div><p>공간을 채우는 장비부터 현장을 움직이는 사람까지.<br className="hidden md:block" /> 행사에 필요한 준비를 한곳에서 연결합니다.</p></Reveal>
          <div className="event-services-grid">
            {pillars.map((pillar, index) => {
              const visual = visuals[index % visuals.length];
              const Icon = visual.icon;
              return <Reveal key={index} delay={index * 80} className="h-full"><article className="event-service-card">
                <div className="event-service-photo"><img src={visual.image} alt={visual.alt} loading="lazy" width="1000" height="667" /><span><Icon size={21} aria-hidden="true" /></span></div>
                <div className="event-service-copy"><p className="event-eyebrow">{visual.label}</p><h3>{pillar.title}</h3><p>{pillar.description}</p>
                  <details className="event-service-details"><summary>세부 서비스 보기 <ChevronDown size={17} aria-hidden="true" /></summary><ul>{pillar.points.map((point) => <li key={point}><Check size={16} aria-hidden="true" />{point}</li>)}</ul></details>
                </div>
              </article></Reveal>;
            })}
          </div>
          <p className="event-image-note">서비스 이해를 돕기 위한 연출 이미지입니다.</p>
          <div className="event-types"><p>어떤 행사든<br className="hidden md:block" /> 목적에 맞게.</p><div>{eventTypes.map((type) => <span key={type}>{type}</span>)}</div></div>
        </Container>
      </section>

      {cases.length > 0 && <section className="event-section event-cases"><Container>
        <Reveal className="event-section-heading"><div><p className="event-eyebrow">ON SITE</p><h2>현장에서 만나는 행사어때</h2></div><Link className="event-inline-link" to="/cases?tab=category%3A%ED%96%89%EC%82%AC">행사 사례 전체보기</Link></Reveal>
        <div className="event-services-grid">{cases.map((item) => <Link key={item.id} to={`/cases/${item.id}`} className="event-case-card"><img src={item.image_url} alt={item.title} loading="lazy" /><span>행사 운영 사례</span><h3>{item.title}</h3>{item.subtitle && <p>{item.subtitle}</p>}</Link>)}</div>
      </Container></section>}

      <section className="event-partner-section"><Container>
        <div className="event-partner-grid">
          <Reveal><p className="event-eyebrow">YOUR EVENT PARTNER</p><h2>준비는 빈틈없이.<br />소통은 간결하게.</h2><p className="event-partner-intro">여러 준비를 하나의 흐름으로.<br />행사어때가 시작부터 마무리까지 함께합니다.</p><div className="event-partner-mark" aria-hidden="true">행사어때</div></Reveal>
          <div className="event-strengths">{strengths.map((item, index) => { const Icon = item.icon; return <Reveal key={item.title} delay={index * 70}><div className="event-strength"><span><Icon size={26} strokeWidth={1.5} aria-hidden="true" /></span><div><h3>{item.title}</h3><p>{item.description}</p></div></div></Reveal>; })}</div>
        </div>
      </Container></section>

      <section className="event-section"><Container>
        <Reveal className="event-section-heading"><div><p className="event-eyebrow">HOW WE WORK</p><h2>시작부터 마무리까지,<br className="md:hidden" /> 함께하는 네 단계</h2></div><p>아직 구체적인 계획이 없어도 괜찮습니다.</p></Reveal>
        <ol className="event-process">{processSteps.map((item, index) => { const Icon = item.icon; return <li key={item.title}><div className="event-process-icon"><Icon size={29} strokeWidth={1.4} aria-hidden="true" /><span>0{index + 1}</span></div><h3>{item.title}</h3><p>{item.description}</p></li>; })}</ol>
      </Container></section>

      <section className="event-cta-section"><Container><div className="event-cta"><div><p className="event-eyebrow">LET’S MAKE YOUR EVENT</p><h2>{cta.title}</h2><p className="whitespace-pre-line">{cta.description}</p></div><EventSiteLink /></div></Container></section>
    </main>
  );
};
