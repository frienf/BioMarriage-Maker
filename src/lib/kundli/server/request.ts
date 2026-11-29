import { EngineError, featureIds, type EngineErrorCode } from '../engine/contract.ts';

export const MAX_BODY_BYTES = 4 * 1024;

const SAFE_ERROR_MESSAGES: Record<EngineErrorCode, string> = {
  INPUT_INVALID: 'Calculation input is invalid.',
  UNSUPPORTED_FEATURE: 'The requested chart is not available.',
  ENGINE_TIMEOUT: 'The chart calculation took too long.',
  ENGINE_UNAVAILABLE: 'The chart engine is unavailable.',
  ENGINE_BAD_OUTPUT: 'The chart could not be calculated.',
  ENGINE_SELF_CHECK_FAILED: 'The chart engine is unavailable.',
  CIRCUIT_OPEN: 'The chart engine is temporarily unavailable.',
  SNAPSHOT_MISMATCH: 'The chart engine returned an invalid result.'
};

const ERROR_STATUS: Record<EngineErrorCode, number> = {
  INPUT_INVALID: 400,
  UNSUPPORTED_FEATURE: 422,
  ENGINE_TIMEOUT: 504,
  ENGINE_UNAVAILABLE: 503,
  ENGINE_BAD_OUTPUT: 503,
  ENGINE_SELF_CHECK_FAILED: 503,
  CIRCUIT_OPEN: 503,
  SNAPSHOT_MISMATCH: 503
};

export function classifyCalculationError(error: unknown): {
  code: EngineErrorCode;
  status: number;
  message: string;
} {
  if (error instanceof EngineError) {
    return {
      code: error.code,
      status: ERROR_STATUS[error.code],
      message: SAFE_ERROR_MESSAGES[error.code]
    };
  }
  if (error instanceof Error && error.message === 'body-too-large') {
    return { code: 'INPUT_INVALID', status: 413, message: 'Calculation request is too large.' };
  }
  if (error instanceof Error && error.message === 'body-read-timeout') {
    return { code: 'ENGINE_TIMEOUT', status: 504, message: SAFE_ERROR_MESSAGES.ENGINE_TIMEOUT };
  }
  return { code: 'INPUT_INVALID', status: 400, message: SAFE_ERROR_MESSAGES.INPUT_INVALID };
}

export function requestClientKey(request: Request, trustedProxy = false): string {
  if (!trustedProxy) return 'unknown';
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || request.headers.get('x-real-ip')?.trim() || 'unknown';
}

async function readPart(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  signal?: AbortSignal
): Promise<ReadableStreamReadResult<Uint8Array>> {
  if (!signal) return reader.read();
  if (signal.aborted) throw new Error('body-read-timeout');
  let onAbort: (() => void) | undefined;
  try {
    return await Promise.race([
      reader.read(),
      new Promise<never>((_, reject) => {
        onAbort = () => {
          void reader.cancel().catch(() => undefined);
          reject(new Error('body-read-timeout'));
        };
        signal.addEventListener('abort', onAbort, { once: true });
      })
    ]);
  } finally {
    if (onAbort) signal.removeEventListener('abort', onAbort);
  }
}

export async function readJsonBody(request: Request, signal?: AbortSignal): Promise<unknown> {
  const declared = Number(request.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) throw new Error('body-too-large');
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const part = await readPart(reader, signal);
      if (part.done) break;
      size += part.value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new Error('body-too-large');
      }
      chunks.push(part.value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function normalizeWant(input: unknown): { input: Record<string, unknown>; want: unknown[] } | null {
  if (!input || typeof input !== 'object' || !Array.isArray((input as { want?: unknown }).want)) return null;
  const record = input as Record<string, unknown>;
  const want = [...new Set(record.want as unknown[])];
  return want.length > featureIds().length ? null : { input: record, want };
}
