import { Body, Controller, Inject, Post, UseGuards } from '@nestjs/common';
import {
  ResolveRequestSchema,
  type ResolveRequest,
  type ResolveResponse,
} from '@masar/shared';
import { ResolvePathUseCase } from '../../application/resolve/resolve-path.use-case';
import { RateLimitGuard } from '../guards/rate-limit.guard';

/**
 * مسار الحل — قلب الـ API: إجابات الأسئلة والخطوات المكتملة → خطة شخصية كاملة.
 * محمي بحد المعدل لأنه نقطة حساب عامة يمكن إغراقها.
 */
@Controller('resolve')
export class ResolveController {
  constructor(
    @Inject(ResolvePathUseCase)
    private readonly resolvePath: ResolvePathUseCase,
  ) {}

  @Post()
  @UseGuards(RateLimitGuard)
  async resolve(@Body() body: unknown): Promise<ResolveResponse> {
    const request: ResolveRequest = ResolveRequestSchema.parse(body);
    return this.resolvePath.execute(request);
  }
}
