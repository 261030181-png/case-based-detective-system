import { listCases } from '@/lib/cases/repository';
import { ok } from '@/lib/cases/http';

export function GET() {
  return ok(listCases());
}
