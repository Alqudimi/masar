import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { AdminKeyError } from '../../domain/errors';
import { provideConfig } from '../../config/config.provider';

/**
 * حارس المشرف — يحمي مسارات المراجعة والإشراف بمفتاح من متغيرات البيئة.
 * إن لم يُضبط ADMIN_KEY فالمسارات مقفلة تمامًا (آمن افتراضيًا).
 */
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const config = provideConfig();
    if (!config.ADMIN_KEY) {
      throw new AdminKeyError();
    }
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const provided = request.headers['x-admin-key'];
    if (typeof provided !== 'string' || provided !== config.ADMIN_KEY) {
      throw new AdminKeyError();
    }
    return true;
  }
}
