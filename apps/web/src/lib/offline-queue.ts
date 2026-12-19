/**
 * طابور البلاغات المؤجلة — جوهر العمل دون اتصال للمحتوى المجتمعي.
 * كل بلاغ تصحيح يُكتب دون شبكة يُحفظ محليًا، ثم يُعاد إرساله
 * بالترتيب عند توفر الاتصال، فلا يخسر المستخدم بلاغه مهما انقطعت الشبكة.
 */
import type { SubmitReportDto } from '@masar/shared';
import { masarApi } from './api';

export interface PendingReport {
  readonly report: SubmitReportDto;
  readonly queuedAt: string;
}

const QUEUE_KEY = 'masar:pending-reports';
const MAX_PENDING = 20;

/** قراءة الطابور الحالي — بيانات تالفة تُهمل بهدوء. */
export function readPending(): readonly PendingReport[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isPendingReport);
  } catch {
    return [];
  }
}

export function pendingCount(): number {
  return readPending().length;
}

export function pushPending(report: SubmitReportDto): void {
  try {
    const queue = [...readPending(), { report, queuedAt: new Date().toISOString() }].slice(
      -MAX_PENDING,
    );
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch {
    /* المساحة ممتلئة — نتجاهل؛ البلاغ الفردي قابل لإعادة المحاولة يدويًا */
  }
}

export function removeSynced(count: number): void {
  try {
    const queue = [...readPending()];
    queue.splice(0, count);
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch {
    /* نتجاهل بصمت */
  }
}

/** إعادة إرسال البلاغات المؤجلة بالترتيب — تتوقف عند أول فشل لتُحاول لاحقًا. */
export async function syncPendingReports(): Promise<{ synced: number; remaining: number }> {
  const queue = readPending();
  let synced = 0;
  for (const entry of queue) {
    try {
      await masarApi.submitReport(entry.report);
      synced += 1;
    } catch {
      break;
    }
  }
  if (synced > 0) {
    removeSynced(synced);
  }
  return { synced, remaining: queue.length - synced };
}

function isPendingReport(value: unknown): value is PendingReport {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as { report?: unknown; queuedAt?: unknown };
  if (typeof record.queuedAt !== 'string' || typeof record.report !== 'object' || record.report === null) {
    return false;
  }
  const report = record.report as { procedure?: unknown; section?: unknown; message?: unknown };
  return (
    typeof report.procedure === 'string' &&
    report.procedure.length > 0 &&
    (report.section === 'step' ||
      report.section === 'question' ||
      report.section === 'document' ||
      report.section === 'other') &&
    typeof report.message === 'string'
  );
}
