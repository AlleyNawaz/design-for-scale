/** Educational starter. You implement createQualityGate. */
export const DEFAULT_GATES = ['install', 'lint', 'typecheck', 'test', 'build'];

export function createQualityGate(_gates = DEFAULT_GATES) {
  return {
    run() {
      throw new Error('NOT_IMPLEMENTED: run');
    },
  };
}
