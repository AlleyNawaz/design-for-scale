export function createLruCache({ capacity, nowFn = () => Date.now() }) {
  return {
    capacity,
    nowFn,
    get() {
      throw new Error('NOT_IMPLEMENTED: get');
    },
    set() {
      throw new Error('NOT_IMPLEMENTED: set');
    },
    stats() {
      throw new Error('NOT_IMPLEMENTED: stats');
    },
    size() {
      throw new Error('NOT_IMPLEMENTED: size');
    },
  };
}
