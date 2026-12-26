// Project 03: Kafka-Style Partitioned Order Processing Pipeline
export class OrderEventPipeline {
  constructor(numPartitions = 3) {
    this.partitions = Array.from({ length: numPartitions }, () => []);
    this.offsets = new Map(); // group -> number[]
  }

  partitionFor(orderId) {
    let h = 0;
    for (let i = 0; i < orderId.length; i++) h = (h * 31 + orderId.charCodeAt(i)) >>> 0;
    return h % this.partitions.length;
  }

  publish(orderId, type, payload) {
    const p = this.partitionFor(orderId);
    const offset = this.partitions[p].length;
    this.partitions[p].push({ orderId, type, payload, offset });
    return { partition: p, offset };
  }

  pollGroup(groupName) {
    const cursors = this.offsets.get(groupName) ?? Array(this.partitions.length).fill(0);
    const batch = [];
    for (let p = 0; p < this.partitions.length; p++) {
      while (cursors[p] < this.partitions[p].length) {
        batch.push(this.partitions[p][cursors[p]++]);
      }
    }
    this.offsets.set(groupName, cursors);
    return batch;
  }
}
