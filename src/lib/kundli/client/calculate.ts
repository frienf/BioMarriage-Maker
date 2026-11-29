import type {
  CalculateRequest,
  ChartResult,
  EngineError,
  Result
} from '../engine/contract.ts';

export async function calculateKundli(request: Omit<CalculateRequest, 'signal'>): Promise<ChartResult> {
  const response = await fetch('/api/kundli/calculate', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(request)
  });
  const result = await response.json() as Result<ChartResult, Pick<EngineError, 'code' | 'message'>>;
  if (!response.ok || !result.ok) throw new Error('The chart calculation could not be completed.');
  return result.value;
}
