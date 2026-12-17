import { getEvidence } from '@/lib/cases/repository';
import { notFound, ok } from '@/lib/cases/http';

export async function GET(_req: Request, { params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  const data = getEvidence(caseId);
  return data ? ok(data) : notFound(caseId);
}
