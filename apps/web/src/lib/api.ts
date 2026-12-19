import type {
  HealthResponse,
  MetaResponse,
  ProcedureDetailResponse,
  ProceduresListResponse,
  PulseResponse,
  ReportDto,
  ReportsListResponse,
  SubmitReportDto,
} from '@masar/shared';

/** العميل الوحيد لنداءات الـ API — كل الصفحات تعبر من هنا. */
const API_BASE: string = (import.meta.env.VITE_API_URL as string | undefined) ?? '/v1';

export class ApiError extends Error {
  constructor(
    readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function buildQueryString(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      search.set(key, String(value));
    }
  }
  const queryString = search.toString();
  return queryString.length > 0 ? `?${queryString}` : '';
}

async function toApiError(response: Response): Promise<ApiError> {
  const body = (await response.json().catch(() => null)) as { message?: string } | null;
  return new ApiError(response.status, body?.message ?? 'تعذر الوصول إلى الخدمة');
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, { headers: { Accept: 'application/json' } });
  if (!response.ok) {
    throw await toApiError(response);
  }
  return (await response.json()) as T;
}

async function sendJson<T>(method: 'POST', path: string, payload: unknown): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw await toApiError(response);
  }
  return (await response.json()) as T;
}

export const masarApi = {
  health: (): Promise<HealthResponse> => getJson('/health'),
  meta: (): Promise<MetaResponse> => getJson('/meta'),
  pulse: (): Promise<PulseResponse> => getJson('/pulse'),
  procedures: (): Promise<ProceduresListResponse> => getJson('/procedures'),
  procedure: (slug: string): Promise<ProcedureDetailResponse> =>
    getJson(`/procedures/${encodeURIComponent(slug)}`),
  listReports: (query: { procedure?: string; limit?: number } = {}): Promise<ReportsListResponse> =>
    getJson(`/reports${buildQueryString(query)}`),
  submitReport: (dto: SubmitReportDto): Promise<ReportDto> =>
    sendJson('POST', '/reports', dto),
};
