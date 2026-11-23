export const EVENT_PAGE_CONTENT_KEY = 'events';

export interface EventPillarContent {
  title: string;
  description: string;
  points: string[];
}

export interface EventPageContent {
  hero: {
    title: string;
    description: string;
    imageUrl: string;
  };
  pillars: EventPillarContent[];
  eventTypes: string[];
  cta: {
    title: string;
    description: string;
  };
}

export const defaultEventPageContent: EventPageContent = {
  hero: {
    title: '행사의 모든 것, 행사어때',
    description: '장소 섭외부터 음향·케이터링·현장 운영까지 한 번에. 필요한 만큼 맡기고 중요한 일에 집중하세요.',
    imageUrl: '/company/service-02.png',
  },
  pillars: [
    {
      title: '기획·운영·장소 대행',
      description: '행사 목적에 맞는 장소 섭외와 대관, 프로그램 기획, 현장 진행까지 맡아서 운영합니다.',
      points: ['호텔·리조트·컨벤션 장소 섭외', '행사 기획 및 프로그램 구성', '현장 디렉팅 · MC · 운영/안전 인력'],
    },
    {
      title: '행사 물품 대여',
      description: '공간을 채우는 장비부터 작은 비품까지, 행사에 필요한 물품을 한곳에서 빌릴 수 있습니다.',
      points: ['전시 부스 · 무대 · 포토존', '음향 · 영상 · 조명 시스템', '테이블 · 의자 · 냉장고 등 가구·비품'],
    },
    {
      title: '제작물 · 케이터링',
      description: '현수막, 인쇄물, 명찰 같은 제작물과 다과·만찬 케이터링까지 함께 준비합니다.',
      points: ['현수막 · 배너 · 팜플렛 · 명찰', '다과 · 간식 · 케이터링', '행사 맞춤 디자인 제작'],
    },
  ],
  eventTypes: [
    '공공기관 행사',
    '학술대회 · 컨퍼런스',
    '기업 워크숍',
    '체육대회 · 송년회',
    '전시부스 · 박람회',
    '교육박람회',
    '해커톤 운영',
    '신입사원 연수 세미나',
    '야외 행사',
  ],
  cta: {
    title: '행사 준비, 아직도 막막하신가요?',
    description: '일정·장소·예산이 아직 미정이어도 괜찮습니다.\n상담을 신청하시면 맞춤 견적과 기획안을 안내해 드립니다.',
  },
};

const str = (value: unknown, fallback: string) =>
  typeof value === 'string' && value.trim() ? value.trim() : fallback;

const strList = (value: unknown, fallback: string[]) => {
  if (!Array.isArray(value)) return fallback;
  const list = value.map((item) => (typeof item === 'string' ? item.trim() : '')).filter(Boolean);
  return list.length > 0 ? list : fallback;
};

export const normalizeEventPageContent = (raw?: Partial<EventPageContent> | null): EventPageContent => {
  const base = defaultEventPageContent;
  const rawPillars = Array.isArray(raw?.pillars) ? raw!.pillars! : [];

  return {
    hero: {
      title: str(raw?.hero?.title, base.hero.title),
      description: str(raw?.hero?.description, base.hero.description),
      imageUrl: str(raw?.hero?.imageUrl, base.hero.imageUrl),
    },
    // 아이콘이 순서에 묶여 있으므로 항상 기본 개수(3개)를 유지한다.
    pillars: base.pillars.map((fallback, index) => ({
      title: str(rawPillars[index]?.title, fallback.title),
      description: str(rawPillars[index]?.description, fallback.description),
      points: strList(rawPillars[index]?.points, fallback.points),
    })),
    eventTypes: strList(raw?.eventTypes, base.eventTypes),
    cta: {
      title: str(raw?.cta?.title, base.cta.title),
      description: str(raw?.cta?.description, base.cta.description),
    },
  };
};
