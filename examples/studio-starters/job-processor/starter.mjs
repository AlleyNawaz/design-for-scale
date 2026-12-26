export function createJobProcessor(nowFn = () => Date.now()) {
  return {
    nowFn,
    enqueue() {
      throw new Error('NOT_IMPLEMENTED: enqueue');
    },
    claim() {
      throw new Error('NOT_IMPLEMENTED: claim');
    },
    complete() {
      throw new Error('NOT_IMPLEMENTED: complete');
    },
    fail() {
      throw new Error('NOT_IMPLEMENTED: fail');
    },
    deadLetters() {
      throw new Error('NOT_IMPLEMENTED: deadLetters');
    },
  };
}
