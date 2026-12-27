/** Educational starter. You implement createSafeToolAgent. This does not call a live model. */
export function createSafeToolAgent() {
  return {
    run() {
      throw new Error("NOT_IMPLEMENTED: run");
    },
    inspect() {
      throw new Error("NOT_IMPLEMENTED: inspect");
    },
  };
}
