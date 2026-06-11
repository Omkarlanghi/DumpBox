export type ItemType =
  | "task"
  | "note"
  | "idea"
  | "bug"
  | "follow_up"
  | "reminder"
  | "learning";

export type ItemStatus =
  | "today"
  | "waiting"
  | "later"
  | "done";

export type ItemPriority =
  | "low"
  | "medium"
  | "high";

export type ItemSource =
  | "text"
  | "voice"
  | "screenshot";

export interface DumpBoxItem {
  id: string;
  type: ItemType;
  title: string;
  details: string;
  person?: string;
  category?: string;
  status: ItemStatus;
  priority: ItemPriority;
  source: ItemSource;
  tags: string[];
  relatedPeople: string[];
  relatedTopics: string[];
  createdAt: string;
  updatedAt: string;
  lastReviewedAt?: string;
  reminderAt?: string;
  attachmentIds?: string[];
}

export interface Attachment {
  id: string;
  itemId: string;
  type: "image";
  name: string;
  mimeType: string;
  blob: Blob;
  createdAt: string;
}

export interface DumpBoxSettings {
  id: "settings";
  ollamaBaseUrl: string;
  ollamaModel: string;
  dailyReviewEnabled: boolean;
  dailyReviewHour: number;
  forgottenAfterDays: number;
  waitingNudgeAfterDays: number;
}
