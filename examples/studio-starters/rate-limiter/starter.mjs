export function createTokenBucket({ capacity, refillPerSec, nowFn = () => Date.now() }) {
  return {
    capacity,
    refillPerSec,
    nowFn,
    allow() {
      throw new Error('NOT_IMPLEMENTED: allow');
    },
  };
}
