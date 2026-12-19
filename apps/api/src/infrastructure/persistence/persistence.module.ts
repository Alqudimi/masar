import { Inject, Module, type OnModuleDestroy } from '@nestjs/common';
import { provideConfig } from '../../config/config.provider';
import type { AppConfig } from '../../config/config.provider';
import {
  APP_CONFIG,
  CORRECTION_REPORT_REPOSITORY,
  PROCEDURE_REPOSITORY,
} from '../../application/tokens';
import { InMemoryCorrectionReportRepository } from './memory/memory-report.repository';
import { SqliteConnection } from './sqlite/sqlite-connection';
import { SqliteCorrectionReportRepository } from './sqlite/sqlite-report.repository';
import { ensureSchema } from './sqlite/sqlite-schema';
import { StaticProcedureRepository } from './static-procedure.repository';

/** رمز اتصال SQLite — لا يُستخدم خارج هذه الوحدة. */
export const SQLITE_CONNECTION = Symbol('SQLITE_CONNECTION');

/**
 * جذر التركيب للثبات (Persistence) — يختار المحرك من الإعدادات:
 * SQLite في الإنتاج والذاكرة في الاختبارات، دون تغيير سطر واحد في منطق الأعمال.
 * الكتالوج المرجعي ثابت في كل الأوضاع لأنه بيانات منقّحة بالشيفرة.
 */
@Module({
  providers: [
    {
      provide: APP_CONFIG,
      useFactory: provideConfig,
    },
    {
      provide: SQLITE_CONNECTION,
      useFactory: (config: AppConfig): SqliteConnection | null => {
        if (config.PERSISTENCE !== 'sqlite') {
          return null;
        }
        const connection = new SqliteConnection(config.DB_PATH);
        ensureSchema(connection);
        return connection;
      },
      inject: [APP_CONFIG],
    },
    {
      provide: PROCEDURE_REPOSITORY,
      useFactory: () => new StaticProcedureRepository(),
    },
    {
      provide: CORRECTION_REPORT_REPOSITORY,
      useFactory: (connection: SqliteConnection | null) =>
        connection
          ? new SqliteCorrectionReportRepository(connection)
          : new InMemoryCorrectionReportRepository(),
      inject: [SQLITE_CONNECTION],
    },
  ],
  exports: [APP_CONFIG, PROCEDURE_REPOSITORY, CORRECTION_REPORT_REPOSITORY],
})
export class PersistenceModule implements OnModuleDestroy {
  constructor(
    @Inject(SQLITE_CONNECTION)
    private readonly connection: SqliteConnection | null,
  ) {}

  onModuleDestroy(): void {
    this.connection?.close();
  }
}
