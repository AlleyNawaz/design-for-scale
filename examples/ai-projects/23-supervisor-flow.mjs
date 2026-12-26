export function dispatchTasks(tasks, workers) { return tasks.map((t, i) => ({ task: t, worker: workers[i % workers.length] })); }
