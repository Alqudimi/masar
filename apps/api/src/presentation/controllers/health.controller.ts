import { Controller, Get } from '@nestjs/common';
import { API_VERSION, type HealthResponse } from '@masar/shared';

@Controller('health')
export class HealthController {
  @Get()
  getHealth(): HealthResponse {
    return {
      status: 'ok',
      version: API_VERSION,
      uptimeSeconds: Math.floor(process.uptime()),
    };
  }
}
