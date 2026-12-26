// Project 07: Multi-Region Data Simulator (RPO / RTO and failover)
export class MultiRegionSimulator {
  constructor(mode = 'active-passive', asyncLagSec = 5) {
    this.mode = mode;
    this.asyncLagSec = asyncLagSec;
    this.regions = {
      'us-east': { up: true, version: 0 },
      'eu-west': { up: true, version: 0 },
    };
  }

  write(region) {
    if (!this.regions[region]?.up) throw new Error('region down');
    this.regions[region].version += 1;
    const other = region === 'us-east' ? 'eu-west' : 'us-east';
    if (this.mode === 'sync-active' && this.regions[other].up) {
      this.regions[other].version = this.regions[region].version;
    }
    return this.regions[region].version;
  }

  failover(failedRegion) {
    this.regions[failedRegion].up = false;
    const standby = failedRegion === 'us-east' ? 'eu-west' : 'us-east';
    const dataLossVersions = this.regions[failedRegion].version - this.regions[standby].version;
    const rpoSec = dataLossVersions > 0 ? this.asyncLagSec : 0;
    const rtoSec = this.mode === 'active-passive' ? 45 : 5;
    return { promotedRegion: standby, dataLossVersions, rpoSec, rtoSec };
  }
}
