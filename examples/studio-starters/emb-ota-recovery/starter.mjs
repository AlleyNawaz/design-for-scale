/** Educational starter. You implement createEmbOtaRecovery. This is a single-process teaching model. It does not flash firmware, read a physical sensor, communicate with a real device, run a real RTOS, or perform a hardware benchmark. */
export function createEmbOtaRecovery() {
  return {
    run() {
      throw new Error("NOT_IMPLEMENTED: run");
    },
    inspect() {
      throw new Error("NOT_IMPLEMENTED: inspect");
    },
  };
}
