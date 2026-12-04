import React from "react";
import { Seo } from "../components/Seo";
import { Container } from "../components/ui/Container";
import { MainVisualSlider } from "../components/MainVisualSlider";
import { MainCategoryTabs } from "../components/MainCategoryTabs";
import { CompanyIntroSection } from "../components/CompanyIntroSection";
import { InstallationCasesSection } from "../components/InstallationCasesSection";
import { NoticeSection } from "../components/NoticeSection";
import { PromoSection } from "../components/PromoSection";
import { RentalProcessSection } from "../components/RentalProcessSection";
import { ClientLogoMarqueeSection } from "../components/ClientLogoMarqueeSection";
import { PopupManager } from "../components/Layout/PopupManager";
import { buildLocalBusinessStructuredData, buildOrganizationStructuredData, buildSeoTitle, buildWebsiteStructuredData } from "../src/utils/seo";

import { RentalPlatformBannerSection } from "../components/RentalPlatformBannerSection";

export const MainPage: React.FC = () => {
  return (
    <main className="bg-white text-black">
      <Seo
        title={buildSeoTitle('종합렌탈 전문기업')}
        description="휴먼파트너는 공공기관·기업 종합렌탈 파트너입니다. 사무기기·IT장비 대량 렌탈(렌탈어때)부터 MICE 행사 대행(행사어때)까지 원스톱 솔루션을 제공합니다."
        canonicalPath="/"
        structuredData={[buildOrganizationStructuredData(), buildWebsiteStructuredData(), buildLocalBusinessStructuredData()]}
      />
      {/* 페이지의 대표 제목. 슬라이드 배너 문구는 h2로 두고, 화면에는 보이지 않게 한다. */}
      <h1 className="sr-only">휴먼파트너 | 공공기관·기업 종합렌탈</h1>
      <PopupManager />

      <MainVisualSlider />

      <ClientLogoMarqueeSection />
      
      <CompanyIntroSection />

      <RentalProcessSection />

      <RentalPlatformBannerSection />

      <MainCategoryTabs />

      <InstallationCasesSection />

      <NoticeSection />

      <PromoSection />
    </main>
  );
};
