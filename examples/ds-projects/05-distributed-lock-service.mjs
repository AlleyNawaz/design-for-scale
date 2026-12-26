// Project 05: Distributed Lock Service with Monotonic Fencing Tokens
export class FencedLockService {
  constructor() {
    this.now = 0;
    this.token = 0;
    this.holder = null;
    this.expiresAt = 0;
    this.storageValue = null;
    this.highestToken = 0;
  }

  acquire(clientId, ttlSec = 10) {
    if (this.holder && this.now < this.expiresAt && this.holder !== clientId) {
      return null;
    }
    this.token += 1;
    this.holder = clientId;
    this.expiresAt = this.now + ttlSec;
    return this.token;
  }

  writeStorage(token, value) {
    if (token < this.highestToken) return { accepted: false, reason: 'stale_fencing_token' };
    this.highestToken = token;
    this.storageValue = value;
    return { accepted: true, highestToken: this.highestToken };
  }
}
