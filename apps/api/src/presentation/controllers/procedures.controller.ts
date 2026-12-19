import { Controller, Get, Inject, Param } from '@nestjs/common';
import type {
  ProcedureDetailResponse,
  ProceduresListResponse,
} from '@masar/shared';
import { GetProcedureUseCase } from '../../application/procedures/get-procedure.use-case';
import { ListProceduresUseCase } from '../../application/procedures/list-procedures.use-case';

/** مسارات الكتالوج المرجعي — قراءة خالصة بلا مفاتيح ولا حدود كتابة. */
@Controller('procedures')
export class ProceduresController {
  constructor(
    @Inject(ListProceduresUseCase)
    private readonly listProcedures: ListProceduresUseCase,
    @Inject(GetProcedureUseCase)
    private readonly getProcedure: GetProcedureUseCase,
  ) {}

  @Get()
  async list(): Promise<ProceduresListResponse> {
    return this.listProcedures.execute();
  }

  @Get(':slug')
  async detail(@Param('slug') slug: string): Promise<ProcedureDetailResponse> {
    return this.getProcedure.execute(slug);
  }
}
