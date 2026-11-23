import React, { useEffect, useState } from 'react';
import { ExternalLink, Loader2, PartyPopper, Save } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getEventPageContent, saveEventPageContent } from '../../src/api/eventContentApi';
import { invalidatePublicDataCache } from '../../src/api/publicDataApi';
import {
  defaultEventPageContent,
  normalizeEventPageContent,
  type EventPageContent,
} from '../../src/data/eventPageContent';

const inputClass =
  'w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-[#001e45] focus:ring-4 focus:ring-[#001e45]/10';

const toLines = (items: string[]) => items.join('\n');
const fromLines = (value: string) => value.split('\n').map((line) => line.trim()).filter(Boolean);

export const EventContentManager: React.FC = () => {
  const [content, setContent] = useState<EventPageContent>(defaultEventPageContent);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getEventPageContent()
      .then(setContent)
      .catch((error) => {
        console.error('Failed to load event page content:', error);
        setContent(defaultEventPageContent);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await saveEventPageContent(content);
      invalidatePublicDataCache();
      setContent(normalizeEventPageContent(saved));
      alert('행사 서비스 페이지를 저장했습니다.');
    } catch (error) {
      console.error('Failed to save event page content:', error);
      alert('저장에 실패했습니다. Supabase에서 `sql/create_page_contents_table.sql`이 실행되어 있는지 확인해 주세요.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="animate-spin text-[#001e45]" size={40} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
              <PartyPopper size={22} className="text-[#FF5B60]" />
              행사 서비스 페이지 관리
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              /events 페이지의 상단 문구, 서비스 카드, 행사 유형, 하단 문구를 수정합니다. 행사 실적은 고객사례 관리에서 카테고리 "행사"로 등록하세요.
            </p>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            공개 페이지 보기
            <ExternalLink size={16} />
          </Link>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">상단 배너</h2>
        <label className="block space-y-2 text-sm font-bold text-slate-700">
          제목
          <input className={inputClass} value={content.hero.title} onChange={(e) => setContent((p) => ({ ...p, hero: { ...p.hero, title: e.target.value } }))} />
        </label>
        <label className="block space-y-2 text-sm font-bold text-slate-700">
          설명
          <textarea rows={2} className={inputClass} value={content.hero.description} onChange={(e) => setContent((p) => ({ ...p, hero: { ...p.hero, description: e.target.value } }))} />
        </label>
        <label className="block space-y-2 text-sm font-bold text-slate-700">
          배경 이미지 주소
          <input className={inputClass} value={content.hero.imageUrl} onChange={(e) => setContent((p) => ({ ...p, hero: { ...p.hero, imageUrl: e.target.value } }))} />
        </label>
      </section>

      {content.pillars.map((pillar, index) => (
        <section key={index} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">서비스 카드 {index + 1}</h2>
          <label className="block space-y-2 text-sm font-bold text-slate-700">
            제목
            <input
              className={inputClass}
              value={pillar.title}
              onChange={(e) => setContent((p) => ({ ...p, pillars: p.pillars.map((item, i) => (i === index ? { ...item, title: e.target.value } : item)) }))}
            />
          </label>
          <label className="block space-y-2 text-sm font-bold text-slate-700">
            설명
            <textarea
              rows={2}
              className={inputClass}
              value={pillar.description}
              onChange={(e) => setContent((p) => ({ ...p, pillars: p.pillars.map((item, i) => (i === index ? { ...item, description: e.target.value } : item)) }))}
            />
          </label>
          <label className="block space-y-2 text-sm font-bold text-slate-700">
            세부 항목 (한 줄에 하나)
            <textarea
              rows={4}
              className={inputClass}
              defaultValue={toLines(pillar.points)}
              onBlur={(e) => setContent((p) => ({ ...p, pillars: p.pillars.map((item, i) => (i === index ? { ...item, points: fromLines(e.target.value) } : item)) }))}
            />
          </label>
        </section>
      ))}

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">행사 유형 (한 줄에 하나)</h2>
        <textarea
          rows={8}
          className={inputClass}
          defaultValue={toLines(content.eventTypes)}
          onBlur={(e) => setContent((p) => ({ ...p, eventTypes: fromLines(e.target.value) }))}
        />
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">하단 상담 문구</h2>
        <label className="block space-y-2 text-sm font-bold text-slate-700">
          제목
          <input className={inputClass} value={content.cta.title} onChange={(e) => setContent((p) => ({ ...p, cta: { ...p.cta, title: e.target.value } }))} />
        </label>
        <label className="block space-y-2 text-sm font-bold text-slate-700">
          설명
          <textarea rows={2} className={inputClass} value={content.cta.description} onChange={(e) => setContent((p) => ({ ...p, cta: { ...p.cta, description: e.target.value } }))} />
        </label>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#001e45] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#132f66] disabled:bg-slate-300"
        >
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={16} />}
          저장
        </button>
      </div>
    </div>
  );
};
