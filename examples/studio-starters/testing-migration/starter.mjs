/** Educational starter. You implement createTestingMigration. This simulates testing in one process. It is not a real production suite. */
export function createTestingMigration() {
  return {
    run() {
      throw new Error('NOT_IMPLEMENTED: run');
    },
    inspect() {
      throw new Error('NOT_IMPLEMENTED: inspect');
    },
  };
}
