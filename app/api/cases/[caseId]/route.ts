import { getCaseDetail } from '@/lib/cases/repository';
import { notFound, ok } from '@/lib/cases/http';

export async function GET(_req: Request, { params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  const detail = getCaseDetail(caseId);
  return detail ? ok(detail) : notFound(caseId);
}
