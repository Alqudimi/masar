import { Inject, Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { APP_CONFIG, CLOCK, CORRECTION_REPORT_REPOSITORY, ID_GENERATOR } from '../application/tokens';
import type { Clock, IdGenerator } from '../application/ports';
import type { AppConfig } from '../config/config.provider';
import type { CorrectionReportRepository } from '../domain/repositories';
import { seedDemoData } from './demo-data';

/**
 * بذر بلاغات تجريبية عند أول إقلاع فقط (قاعدة البلاغات فارغة)
 * حتى تظهر واجهة المجتمع حيّة فورًا في بيئة التطوير — كل بلاغ موسوم [تجريبي].
 */
@Injectable()
export class DemoSeeder implements OnApplicationBootstrap {
  private readonly logger = new Logger(DemoSeeder.name);

  constructor(
    @Inject(APP_CONFIG)
    private readonly config: AppConfig,
    @Inject(CORRECTION_REPORT_REPOSITORY)
    private readonly reports: CorrectionReportRepository,
    @Inject(CLOCK)
    private readonly clock: Clock,
    @Inject(ID_GENERATOR)
    private readonly ids: IdGenerator,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (!this.config.SEED_DEMO) {
      return;
    }
    const reportCount = await this.reports.count();
    if (reportCount > 0) {
      return;
    }
    const result = await seedDemoData({
      reports: this.reports,
      clock: this.clock,
      ids: this.ids,
    });
    this.logger.log(
      `زُرعت بيانات تجريبية (موسومة [تجريبي]): ${result.reports} بلاغ تصحيح — ${result.approved} معتمدًا و${result.pending} بانتظار المراجعة`,
    );
  }
}
