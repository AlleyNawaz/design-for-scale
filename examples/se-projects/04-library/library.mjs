export class LibrarySystem {
  #copies = new Map();
  #loans = new Map();
  #reservations = new Map();
  #maxLoans;

  constructor({ maxLoans = 2 } = {}) {
    this.#maxLoans = maxLoans;
  }

  addCopy(copyId, isbn) {
    this.#copies.set(copyId, { copyId, isbn, status: 'AVAILABLE' });
  }

  reserve(isbn, memberId) {
    const queue = this.#reservations.get(isbn) ?? [];
    if (!queue.includes(memberId)) queue.push(memberId);
    this.#reservations.set(isbn, queue);
    return queue.length;
  }

  borrow(memberId, copyId) {
    const copy = this.#copies.get(copyId);
    if (!copy) return { ok: false, error: 'copy_not_found' };
    if (copy.status !== 'AVAILABLE') return { ok: false, error: 'copy_unavailable' };
    const queue = this.#reservations.get(copy.isbn) ?? [];
    if (queue.length > 0 && queue[0] !== memberId) {
      return { ok: false, error: 'reserved_for_other_member' };
    }
    const active = [...this.#loans.values()].filter((l) => l.memberId === memberId && !l.returned);
    if (active.length >= this.#maxLoans) return { ok: false, error: 'member_limit_reached' };

    if (queue[0] === memberId) queue.shift();
    copy.status = 'LOANED';
    const loan = { id: `L-${this.#loans.size + 1}`, memberId, copyId, returned: false };
    this.#loans.set(loan.id, loan);
    return { ok: true, loan };
  }

  returnLoan(loanId) {
    const loan = this.#loans.get(loanId);
    if (!loan || loan.returned) return { ok: false, error: 'invalid_loan' };
    loan.returned = true;
    const copy = this.#copies.get(loan.copyId);
    copy.status = 'AVAILABLE';
    const nextMember = (this.#reservations.get(copy.isbn) ?? [])[0] ?? null;
    return { ok: true, nextReservedMember: nextMember };
  }
}
