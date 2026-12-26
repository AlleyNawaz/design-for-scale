export function createChatHub() {
  const rooms = new Map();
  const presence = new Set();
  return {
    connect(userId) { presence.add(userId); },
    disconnect(userId) { presence.delete(userId); },
    online: (userId) => presence.has(userId),
    send(roomId, userId, text) {
      if (!presence.has(userId)) return { ok: false, error: 'not_connected' };
      const list = rooms.get(roomId) ?? [];
      const msg = { seq: list.length + 1, userId, text };
      list.push(msg);
      rooms.set(roomId, list);
      return { ok: true, msg };
    },
    replaySince(roomId, lastSeq = 0) {
      return (rooms.get(roomId) ?? []).filter((m) => m.seq > lastSeq);
    },
  };
}
