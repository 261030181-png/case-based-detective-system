import { NextResponse } from 'next/server';
import { getSuspects } from '@/lib/cases/repository';
import { getSolution } from '@/lib/cases/solutions';
import { notFound } from '@/lib/cases/http';
import type { SubmitAnswerResult } from '@/lib/cases/types';

export async function POST(req: Request, { params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  const suspects = getSuspects(caseId);
  const solution = getSolution(caseId);
  if (!suspects || !solution) return notFound(caseId);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be JSON' }, { status: 400 });
  }

  const { suspectId, reveal } = (body ?? {}) as { suspectId?: unknown; reveal?: unknown };

  if (reveal === true) {
    const result: SubmitAnswerResult = {
      caseId,
      correct: false,
      revealed: true,
      message: 'Investigation closed without a correct accusation. The case file has been unsealed.',
      solution,
    };
    return NextResponse.json(result);
  }

  if (typeof suspectId !== 'string' || suspectId.length > 64) {
    return NextResponse.json({ error: 'suspectId is required' }, { status: 400 });
  }

  const accused = suspects.find((s) => s.id === suspectId);
  if (!accused) {
    return NextResponse.json({ error: 'That suspect does not belong to this case' }, { status: 400 });
  }

  const correct = accused.id === solution.culpritId;
  const result: SubmitAnswerResult = correct
    ? {
        caseId,
        correct: true,
        revealed: true,
        accusedName: accused.name,
        message: `Accusation confirmed. ${accused.name} is responsible.`,
        solution,
      }
    : {
        caseId,
        correct: false,
        revealed: false,
        accusedName: accused.name,
        message: `The evidence does not hold against ${accused.name}. Re-examine the timeline, alibis and contradictions.`,
      };

  return NextResponse.json(result);
}
