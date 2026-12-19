import { Module, type Provider } from '@nestjs/common';
import {
  CLOCK,
  CORRECTION_REPORT_REPOSITORY,
  ID_GENERATOR,
  PROCEDURE_REPOSITORY,
} from './application/tokens';
import type { Clock, IdGenerator } from './application/ports';
import type {
  CorrectionReportRepository,
  ProcedureRepository,
} from './domain/repositories';
import { GetProcedureUseCase } from './application/procedures/get-procedure.use-case';
import { ListProceduresUseCase } from './application/procedures/list-procedures.use-case';
import { ResolvePathUseCase } from './application/resolve/resolve-path.use-case';
import { GetPulseUseCase } from './application/pulse/get-pulse.use-case';
import { ListReportsUseCase } from './application/reports/list-reports.use-case';
import { ReviewReportUseCase } from './application/reports/review-report.use-case';
import { SubmitReportUseCase } from './application/reports/submit-report.use-case';
import { CryptoIdGenerator } from './infrastructure/id/crypto-id-generator';
import { PersistenceModule } from './infrastructure/persistence/persistence.module';
import { RateLimiterService } from './infrastructure/rate-limit/rate-limiter.service';
import { SystemClock } from './infrastructure/time/system-clock';
import { AdminController } from './presentation/controllers/admin.controller';
import { HealthController } from './presentation/controllers/health.controller';
import { MetaController } from './presentation/controllers/meta.controller';
import { ProceduresController } from './presentation/controllers/procedures.controller';
import { PulseController } from './presentation/controllers/pulse.controller';
import { ReportsController } from './presentation/controllers/reports.controller';
import { ResolveController } from './presentation/controllers/resolve.controller';
import { RateLimitGuard } from './presentation/guards/rate-limit.guard';
import { DemoSeeder } from './bootstrap/demo-seeder';

/**
 * جذر التركيب — المكان الوحيد الذي يجمع فيه كل شيء.
 * حالات الاستخدام تُصنع بمصانع صريحة (لا تعرف أبدًا اسم NestJS)،
 * والمستودعات تأتي من وحدة الثبات حسب المحرك المختار في الإعدادات.
 */
const useCaseProviders: Provider[] = [
  {
    provide: ListProceduresUseCase,
    useFactory: (procedures: ProcedureRepository) => new ListProceduresUseCase(procedures),
    inject: [PROCEDURE_REPOSITORY],
  },
  {
    provide: GetProcedureUseCase,
    useFactory: (procedures: ProcedureRepository) => new GetProcedureUseCase(procedures),
    inject: [PROCEDURE_REPOSITORY],
  },
  {
    provide: ResolvePathUseCase,
    useFactory: (procedures: ProcedureRepository) => new ResolvePathUseCase(procedures),
    inject: [PROCEDURE_REPOSITORY],
  },
  {
    provide: GetPulseUseCase,
    useFactory: (procedures: ProcedureRepository, reports: CorrectionReportRepository) =>
      new GetPulseUseCase(procedures, reports),
    inject: [PROCEDURE_REPOSITORY, CORRECTION_REPORT_REPOSITORY],
  },
  {
    provide: SubmitReportUseCase,
    useFactory: (
      reports: CorrectionReportRepository,
      procedures: ProcedureRepository,
      clock: Clock,
      ids: IdGenerator,
    ) => new SubmitReportUseCase(reports, procedures, clock, ids),
    inject: [CORRECTION_REPORT_REPOSITORY, PROCEDURE_REPOSITORY, CLOCK, ID_GENERATOR],
  },
  {
    provide: ListReportsUseCase,
    useFactory: (reports: CorrectionReportRepository) => new ListReportsUseCase(reports),
    inject: [CORRECTION_REPORT_REPOSITORY],
  },
  {
    provide: ReviewReportUseCase,
    useFactory: (reports: CorrectionReportRepository, clock: Clock) =>
      new ReviewReportUseCase(reports, clock),
    inject: [CORRECTION_REPORT_REPOSITORY, CLOCK],
  },
];

@Module({
  imports: [PersistenceModule],
  controllers: [
    HealthController,
    MetaController,
    ProceduresController,
    ResolveController,
    PulseController,
    ReportsController,
    AdminController,
  ],
  providers: [
    { provide: CLOCK, useClass: SystemClock },
    { provide: ID_GENERATOR, useClass: CryptoIdGenerator },
    RateLimiterService,
    RateLimitGuard,
    DemoSeeder,
    ...useCaseProviders,
  ],
})
export class AppModule {}
