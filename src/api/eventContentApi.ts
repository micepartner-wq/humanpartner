import { getPageContentEntry, upsertPageContentEntry } from './pageContentApi';
import {
  EVENT_PAGE_CONTENT_KEY,
  defaultEventPageContent,
  normalizeEventPageContent,
  type EventPageContent,
} from '../data/eventPageContent';

export const getEventPageContent = async (): Promise<EventPageContent> => {
  const entry = await getPageContentEntry<EventPageContent>(EVENT_PAGE_CONTENT_KEY);
  return normalizeEventPageContent(entry?.content || defaultEventPageContent);
};

export const saveEventPageContent = async (content: EventPageContent): Promise<EventPageContent> => {
  const normalized = normalizeEventPageContent(content);
  const saved = await upsertPageContentEntry(EVENT_PAGE_CONTENT_KEY, normalized);
  return normalizeEventPageContent(saved?.content || normalized);
};
