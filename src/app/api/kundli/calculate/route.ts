import { NextResponse } from 'next/server';
import { createKundliOrchestrator } from '@/lib/kundli/server/orchestrator';
import { loadPlanAEngine } from '@/lib/kundli/client/load-engine';
import { classifyCalculationError, normalizeWant, readJsonBody, requestClientKey } from '@/lib/kundli/server/request';
import type { CalculateRequest } from '@/lib/kundli/engine/contract';

export const runtime = 'nodejs';
const CALCULATION_TIMEOUT_MS = 10_000;
const MAX_ACTIVE_CALCULATIONS = 2;
let activeCalculations = 0;
const activeByClient = new Map<string, number>();

export async function POST(request: Request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CALCULATION_TIMEOUT_MS);
  let admitted = false;
  let clientKey = 'unknown';
  try {
    const input = await readJsonBody(request, controller.signal);
    const normalized = normalizeWant(input);
    if (!normalized) throw new Error('invalid-input');
    const { input: inputRecord, want } = normalized;
    clientKey = requestClientKey(request, process.env.TRUST_PROXY === 'true');
    if (clientKey !== 'unknown' && (activeByClient.get(clientKey) ?? 0) >= 1) {
      return NextResponse.json(
        { ok: false, error: { code: 'ENGINE_UNAVAILABLE', message: 'Calculation is busy.' } },
        { status: 429 }
      );
    }
    if (activeCalculations >= MAX_ACTIVE_CALCULATIONS) {
      return NextResponse.json(
        { ok: false, error: { code: 'ENGINE_UNAVAILABLE', message: 'Calculation is busy.' } },
        { status: 503 }
      );
    }
    activeCalculations++;
    if (clientKey !== 'unknown') {
      activeByClient.set(clientKey, (activeByClient.get(clientKey) ?? 0) + 1);
    }
    admitted = true;
    const engine = await loadPlanAEngine();
    const result = await createKundliOrchestrator(engine).calculate({
      ...inputRecord,
      want,
      signal: controller.signal
    } as CalculateRequest);
    if (!result.ok) {
      const failure = classifyCalculationError(result.error);
      return NextResponse.json(
        { ok: false, error: { code: failure.code, message: failure.message } },
        { status: failure.status }
      );
    }
    return NextResponse.json({ ok: true, value: result.value });
  } catch (error) {
    const failure = classifyCalculationError(error);
    return NextResponse.json(
      { ok: false, error: { code: failure.code, message: failure.message } },
      { status: failure.status }
    );
  } finally {
    clearTimeout(timer);
    if (admitted) {
      activeCalculations--;
      if (clientKey !== 'unknown') {
        const remaining = (activeByClient.get(clientKey) ?? 1) - 1;
        if (remaining > 0) activeByClient.set(clientKey, remaining);
        else activeByClient.delete(clientKey);
      }
    }
  }
}
