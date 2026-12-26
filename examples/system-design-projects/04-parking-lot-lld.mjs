export class ParkingLot {
  constructor(capacity) {
    this.spots = Array.from({ length: capacity }, (_, i) => ({ id: i + 1, busy: false }));
    this.tickets = new Map();
  }
  park(plate, entryMs = 0) {
    const spot = this.spots.find((s) => !s.busy);
    if (!spot) throw new Error('Lot full');
    spot.busy = true;
    const id = `t-${spot.id}-${entryMs}`;
    this.tickets.set(id, { spotId: spot.id, plate, entryMs });
    return id;
  }
  exit(ticketId, exitMs, centsPerHour = 500) {
    const t = this.tickets.get(ticketId);
    if (!t) throw new Error('Invalid ticket');
    const spot = this.spots.find((s) => s.id === t.spotId);
    if (spot) spot.busy = false;
    this.tickets.delete(ticketId);
    const hours = Math.max(1, Math.ceil((exitMs - t.entryMs) / 3_600_000));
    return { spotId: t.spotId, totalCents: hours * centsPerHour };
  }
}
