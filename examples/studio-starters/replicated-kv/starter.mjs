export function createReplicaSet() {
  return {
    write() {
      throw new Error('NOT_IMPLEMENTED: write');
    },
    read() {
      throw new Error('NOT_IMPLEMENTED: read');
    },
    replicate() {
      throw new Error('NOT_IMPLEMENTED: replicate');
    },
  };
}
