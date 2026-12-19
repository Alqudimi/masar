import { Controller, Get } from '@nestjs/common';
import {
  API_VERSION,
  APP_NAME_AR,
  GUIDE_NOTE_AR,
  MetaResponseSchema,
  type MetaResponse,
  REPORT_SECTION_LABELS_AR,
  REPORT_SECTIONS,
  REPO_URL,
} from '@masar/shared';
import { PROCEDURES } from '@masar/shared';

/** وصف الخدمة والقوائم المرجعية — يستهلكه المستثمرون في الـ API والواجهة. */
@Controller('meta')
export class MetaController {
  @Get()
  getMeta(): MetaResponse {
    return MetaResponseSchema.parse({
      app: APP_NAME_AR,
      version: API_VERSION,
      repoUrl: REPO_URL,
      guideNote: GUIDE_NOTE_AR,
      procedures: PROCEDURES.map((procedure) => ({
        id: procedure.id,
        title: procedure.title,
        authority: procedure.authority,
      })),
      reportSections: REPORT_SECTIONS.map((section) => ({
        id: section,
        label: REPORT_SECTION_LABELS_AR[section],
      })),
    });
  }
}
