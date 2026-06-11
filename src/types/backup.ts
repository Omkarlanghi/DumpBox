import type { DumpBoxItem, DumpBoxSettings } from "./item";

export interface BackupData {
  version: number;
  exportedAt: string;
  items: DumpBoxItem[];
  settings: DumpBoxSettings | null;
}
