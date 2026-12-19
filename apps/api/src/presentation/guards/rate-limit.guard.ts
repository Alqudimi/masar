import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { RateLimitError } from '../../domain/errors';
import { RateLimiterService } from '../../infrastructure/rate-limit/rate-limiter.service';

/**
 * حارس حدود المعدل — يقيّد نقاط الكتابة العامة (إرسال بلاغات التصحيح)
 * لكل عنوان IP لحماية الخدمة من الإغراق.
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    @Inject(RateLimiterService)
    private readonly limiter: RateLimiterService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const result = this.limiter.consume(`writes:${request.ip ?? 'unknown'}`);
    if (!result.allowed) {
      throw new RateLimitError(result.retryAfterSeconds);
    }
    return true;
  }
}
