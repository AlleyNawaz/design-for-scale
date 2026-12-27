export type OrderCommand =
  | { type: 'PlaceOrder'; id: string; total: number }
  | { type: 'CancelOrder'; id: string };

export type OrderEvent =
  | { seq: number; type: 'OrderPlaced'; id: string; total: number }
  | { seq: number; type: 'OrderCancelled'; id: string };

export interface OrderReadModel {
  id: string;
  total: number;
  status: 'placed' | 'cancelled';
}

export interface CqrsLabState {
  events: OrderEvent[];
  readModel: OrderReadModel[];
  snapshot: { seq: number; readModel: OrderReadModel[] } | null;
}

export function emptyCqrsLab(): CqrsLabState {
  return { events: [], readModel: [], snapshot: null };
}

function cloneRead(rows: OrderReadModel[]): OrderReadModel[] {
  return rows.map((row) => ({ ...row }));
}

export function applyOrderEvent(rows: OrderReadModel[], event: OrderEvent): OrderReadModel[] {
  const next = cloneRead(rows);
  if (event.type === 'OrderPlaced') {
    if (!next.some((row) => row.id === event.id)) next.push({ id: event.id, total: event.total, status: 'placed' });
    return next;
  }
  return next.map((row) => (row.id === event.id ? { ...row, status: 'cancelled' } : row));
}

export function handleOrderCommand(state: CqrsLabState, command: OrderCommand): { state: CqrsLabState; error?: string } {
  if (command.type === 'PlaceOrder') {
    if (!command.id.trim() || command.total <= 0) return { state, error: 'PlaceOrder needs an id and a positive total.' };
    if (state.events.some((event) => event.type === 'OrderPlaced' && event.id === command.id)) {
      return { state, error: 'That order id is already placed.' };
    }
    const event: OrderEvent = { seq: state.events.length + 1, type: 'OrderPlaced', id: command.id, total: command.total };
    const events = [...state.events, event];
    return { state: { ...state, events, readModel: applyOrderEvent(state.readModel, event) } };
  }
  const placed = state.events.some((event) => event.type === 'OrderPlaced' && event.id === command.id);
  const cancelled = state.events.some((event) => event.type === 'OrderCancelled' && event.id === command.id);
  if (!placed) return { state, error: 'CancelOrder needs a placed order.' };
  if (cancelled) return { state, error: 'That order is already cancelled.' };
  const event: OrderEvent = { seq: state.events.length + 1, type: 'OrderCancelled', id: command.id };
  const events = [...state.events, event];
  return { state: { ...state, events, readModel: applyOrderEvent(state.readModel, event) } };
}

export function rebuildProjection(events: OrderEvent[]): OrderReadModel[] {
  return events.reduce<OrderReadModel[]>((rows, event) => applyOrderEvent(rows, event), []);
}

export function replayEvents(state: CqrsLabState): CqrsLabState {
  return { ...state, readModel: rebuildProjection(state.events) };
}

export function takeSnapshot(state: CqrsLabState): CqrsLabState {
  return { ...state, snapshot: { seq: state.events.length, readModel: cloneRead(state.readModel) } };
}

export function restoreFromSnapshot(state: CqrsLabState): CqrsLabState {
  if (!state.snapshot) return replayEvents(state);
  const later = state.events.filter((event) => event.seq > state.snapshot!.seq);
  const readModel = later.reduce<OrderReadModel[]>((rows, event) => applyOrderEvent(rows, event), cloneRead(state.snapshot.readModel));
  return { ...state, readModel };
}
