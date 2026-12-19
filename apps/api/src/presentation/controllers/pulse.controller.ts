import { Controller, Get, Inject } from '@nestjs/common';
import type { PulseResponse } from '@masar/shared';
import { GetPulseUseCase } from '../../application/pulse/get-pulse.use-case';

/** نبض المنصة — أعداد مرجعية حقيقية من الكتالوج والبلاغات، بلا أي افتراضات. */
@Controller('pulse')
export class PulseController {
  constructor(
    @Inject(GetPulseUseCase)
    private readonly getPulse: GetPulseUseCase,
  ) {}

  @Get()
  async pulse(): Promise<PulseResponse> {
    return this.getPulse.execute();
  }
}
