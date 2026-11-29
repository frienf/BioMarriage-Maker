import { NextResponse } from 'next/server';
import { createKundliOrchestrator } from '@/lib/kundli/server/orchestrator';
import { loadPlanAEngine } from '@/lib/kundli/client/load-engine';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const input = await request.json();
    const engine = await loadPlanAEngine();
    const result = await createKundliOrchestrator(engine).calculate(input);
    if (!result.ok) {
      const status = result.error.code === 'INPUT_INVALID' ? 400 :
        result.error.code === 'UNSUPPORTED_FEATURE' ? 422 : 503;
      return NextResponse.json(
        { ok: false, error: { code: result.error.code, message: result.error.message } },
        { status }
      );
    }
    return NextResponse.json({ ok: true, value: result.value });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: 'INPUT_INVALID', message: 'Calculation input is invalid.' } },
      { status: 400 }
    );
  }
}
