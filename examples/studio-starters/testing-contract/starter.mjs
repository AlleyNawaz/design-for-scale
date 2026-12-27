/** Educational starter. You implement createTestingContract. This simulates testing in one process. It is not a real production suite. */
export function createTestingContract() {
  return {
    run() {
      throw new Error('NOT_IMPLEMENTED: run');
    },
    inspect() {
      throw new Error('NOT_IMPLEMENTED: inspect');
    },
  };
}
