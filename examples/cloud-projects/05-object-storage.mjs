// Project 05: Versioned Object Storage Abstraction with Lifecycle Archival
export class ObjectStoreSim {
  constructor() {
    this.buckets = new Map();
  }

  putObject(key, content, ageDays = 0) {
    const versions = this.buckets.get(key) ?? [];
    const versionId = `v${versions.length + 1}`;
    const storageClass = ageDays >= 90 ? 'ARCHIVE' : ageDays >= 30 ? 'INFREQUENT' : 'STANDARD';
    versions.push({ versionId, content, storageClass });
    this.buckets.set(key, versions);
    return versionId;
  }

  getLatest(key) {
    const versions = this.buckets.get(key) ?? [];
    return versions[versions.length - 1] ?? null;
  }
}
