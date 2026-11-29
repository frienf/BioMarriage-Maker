import type { VedicEngine } from '../engine/contract.ts';

let enginePromise: Promise<VedicEngine> | undefined;

export function loadPlanAEngine(): Promise<VedicEngine> {
  if (!enginePromise) {
    enginePromise = import('../engine/ts/engine.ts')
      .then(async ({ createPlanAEngine }) => {
        const engine = createPlanAEngine();
        await engine.selfCheck();
        return engine;
      })
      .catch((error: unknown) => {
        enginePromise = undefined;
        throw error;
      });
  }
  return enginePromise;
}
