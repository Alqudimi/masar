import type { SqliteConnection } from './sqlite-connection';

/**
 * مخطط قاعدة البيانات — idempotent بحيث يُنشئ الجداول مرة واحدة فقط.
 * الكتالوج المرجعي (الإجراءات) خارج القاعدة عمدًا: هي بيانات منقّحة بالشيفرة،
 * والقاعدة تُستخدم حصرًا للبيانات التي يكتبها المستخدمون (بلاغات التصحيح).
 */
const DDL = `
CREATE TABLE IF NOT EXISTS correction_reports (
  id TEXT PRIMARY KEY,
  procedure_slug TEXT NOT NULL,
  section TEXT NOT NULL CHECK (section IN ('step','question','document','other')),
  target_id TEXT,
  message TEXT NOT NULL,
  contact TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  review_note TEXT,
  created_at TEXT NOT NULL,
  reviewed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_reports_procedure
  ON correction_reports (procedure_slug, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_status
  ON correction_reports (status, created_at DESC);
`;

export function ensureSchema(connection: SqliteConnection): void {
  connection.exec(DDL);
}
