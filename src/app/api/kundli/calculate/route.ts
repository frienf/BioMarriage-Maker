import { NextResponse } from 'next/server';
import { createKundliOrchestrator } from '@/lib/kundli/server/orchestrator';
import { loadPlanAEngine } from '@/lib/kundli/client/load-engine';
import { normalizeWant, readJsonBody } from '@/lib/kundli/server/request';

export const runtime = 'nodejs';
const CALCULATION_TIMEOUT_MS = 10_000;
const MAX_ACTIVE_CALCULATIONS = 2;
let activeCalculations = 0;

export async function POST(request: Request) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let controller: AbortController | undefined;
  let admitted = false;
  try {
    const input = await readJsonBody(request);
    const normalized = normalizeWant(input);
    if (!normalized) throw new Error('invalid-input');
    const { input: inputRecord, want } = normalized;
    if (activeCalculations >= MAX_ACTIVE_CALCULATIONS) {
      return NextResponse.json(
        { ok: false, error: { code: 'ENGINE_UNAVAILABLE', message: 'Calculation is busy.' } },
        { status: 503 }
      );
    }
    activeCalculations++;
    admitted = true;
    const engine = await loadPlanAEngine();
    controller = new AbortController();
    timer = setTimeout(() => controller?.abort(), CALCULATION_TIMEOUT_MS);
    const result = await createKundliOrchestrator(engine).calculate({
      ...inputRecord,
      want,
      signal: controller.signal
    } as never);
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
  } finally {
    if (timer) clearTimeout(timer);
    if (admitted) activeCalculations--;
  }
}
