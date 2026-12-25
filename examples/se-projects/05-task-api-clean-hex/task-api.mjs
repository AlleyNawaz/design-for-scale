// Pure Domain Layer (zero framework / IO imports)
export function makeTask({ id, title, now }) {
  const clean = String(title ?? '').trim();
  if (clean.length < 3) return { ok: false, error: 'title_too_short' };
  return { ok: true, value: Object.freeze({ id, title: clean, done: false, createdAt: now() }) };
}

export function markTaskDone(task, now) {
  if (task.done) return { ok: false, error: 'already_done' };
  return { ok: true, value: Object.freeze({ ...task, done: true, completedAt: now() }) };
}

// Application Use Cases (Ports & Adapters: depends solely on injected repo + clock + idGen)
export function createTaskUseCases({ taskRepo, clock, idGen }) {
  return {
    create(input) {
      const clean = String(input?.title ?? '').trim();
      if (clean.length < 3) return { ok: false, error: 'title_too_short' };
      const built = makeTask({ id: idGen(), title: clean, now: clock });
      if (!built.ok) return built;
      taskRepo.save(built.value);
      return built;
    },
    complete(id) {
      const existing = taskRepo.findById(id);
      if (!existing) return { ok: false, error: 'not_found' };
      const next = markTaskDone(existing, clock);
      if (!next.ok) return next;
      taskRepo.save(next.value);
      return next;
    },
    list() {
      return taskRepo.listAll();
    },
  };
}

// Secondary Adapter: In-memory store (replaceable by Postgres/SQLite adapter)
export function createInMemoryTaskRepo() {
  const store = new Map();
  return {
    save: (t) => { store.set(t.id, t); },
    findById: (id) => store.get(id) ?? null,
    listAll: () => [...store.values()],
  };
}

// Primary Adapter: Framework-agnostic HTTP-style router handler
export function createTaskHttpAdapter(useCases) {
  return (method, path, body) => {
    if (method === 'POST' && path === '/tasks') {
      const res = useCases.create(body);
      return res.ok ? { status: 201, body: res.value } : { status: 400, body: { error: res.error } };
    }
    if (method === 'GET' && path === '/tasks') {
      return { status: 200, body: useCases.list() };
    }
    const m = /^\/tasks\/([^/]+)\/complete$/.exec(path);
    if (method === 'POST' && m) {
      const res = useCases.complete(m[1]);
      if (res.ok) return { status: 200, body: res.value };
      return { status: res.error === 'not_found' ? 404 : 409, body: { error: res.error } };
    }
    return { status: 404, body: { error: 'route_not_found' } };
  };
}
