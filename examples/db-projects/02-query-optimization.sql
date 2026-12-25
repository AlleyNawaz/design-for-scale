CREATE TABLE events (id INTEGER PRIMARY KEY, tenant_id INTEGER, kind TEXT, created_at INTEGER);
INSERT INTO events VALUES (1, 1, 'click', 100), (2, 1, 'buy', 110), (3, 2, 'click', 120), (4, 1, 'buy', 130);
EXPLAIN QUERY PLAN SELECT id, created_at FROM events WHERE tenant_id = 1 AND kind = 'buy' ORDER BY created_at DESC;
CREATE INDEX idx_events_tenant_kind_ts ON events(tenant_id, kind, created_at);
EXPLAIN QUERY PLAN SELECT id, created_at FROM events WHERE tenant_id = 1 AND kind = 'buy' ORDER BY created_at DESC;
