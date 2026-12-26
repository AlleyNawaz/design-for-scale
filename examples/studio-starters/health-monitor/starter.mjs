export function createHealthMonitor({ failureThreshold = 3 } = {}) {
  return {
    failureThreshold,
    register() {
      throw new Error('NOT_IMPLEMENTED: register');
    },
    check() {
      throw new Error('NOT_IMPLEMENTED: check');
    },
    status() {
      throw new Error('NOT_IMPLEMENTED: status');
    },
    incidents() {
      throw new Error('NOT_IMPLEMENTED: incidents');
    },
  };
}
