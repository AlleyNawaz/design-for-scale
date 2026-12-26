// Project 06: CQRS App with Rebuildable Read Projection
export class CqrsOrderService {
  constructor() {
    this.writeLog = [];
    this.readModel = new Map();
  }

  placeOrder(id, user, total) {
    this.writeLog.push({ type: 'OrderPlaced', id, user, total });
  }

  cancelOrder(id) {
    this.writeLog.push({ type: 'OrderCancelled', id });
  }

  rebuildReadModel() {
    this.readModel.clear();
    for (const e of this.writeLog) {
      if (e.type === 'OrderPlaced') this.readModel.set(e.id, { user: e.user, total: e.total, status: 'placed' });
      if (e.type === 'OrderCancelled' && this.readModel.has(e.id)) this.readModel.get(e.id).status = 'cancelled';
    }
    return this.readModel.size;
  }
}
