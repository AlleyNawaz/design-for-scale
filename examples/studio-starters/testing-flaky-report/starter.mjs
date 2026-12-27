/** Educational starter. You implement createTestingFlakyReport. This simulates testing in one process. It is not a real production suite. */
export function createTestingFlakyReport() {
  return {
    run() {
      throw new Error('NOT_IMPLEMENTED: run');
    },
    inspect() {
      throw new Error('NOT_IMPLEMENTED: inspect');
    },
  };
}
