export type EventType = 'PAGE_VIEW' | 'DOWNLOAD_CV';

export interface CreateActivityLogDTO {
  eventType: EventType;
  pagePath?: string;
  userAgent?: string;
  country?: string;
  referrer?: string;
}
