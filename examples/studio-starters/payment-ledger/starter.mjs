export function createLedger() {
  return {
    openAccount() {
      throw new Error('NOT_IMPLEMENTED: openAccount');
    },
    deposit() {
      throw new Error('NOT_IMPLEMENTED: deposit');
    },
    transfer() {
      throw new Error('NOT_IMPLEMENTED: transfer');
    },
    balance() {
      throw new Error('NOT_IMPLEMENTED: balance');
    },
    postings() {
      throw new Error('NOT_IMPLEMENTED: postings');
    },
  };
}
