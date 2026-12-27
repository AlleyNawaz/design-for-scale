/** Educational starter. You implement createDsFailureInject. This simulates failure injection in one process. It is not a real multi-node deployment. */
export function createDsFailureInject() {
  return {
    run() {
      throw new Error('NOT_IMPLEMENTED: run');
    },
    inspect() {
      throw new Error('NOT_IMPLEMENTED: inspect');
    },
  };
}
