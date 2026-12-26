export interface SimCommit {
  id: string;
  branch: string;
  message: string;
  parents: string[];
  shared: boolean;
}

export interface GitSimState {
  commits: SimCommit[];
  branches: Record<string, string>;
  head: string;
  seq: number;
  note: string;
  conflict: null | { file: string; ours: string; theirs: string };
}

export const GIT_SIM_HONESTY =
  'Educational Git model only. These buttons do not run Git and do not modify a real repository.';

export function createGitSim(): GitSimState {
  return {
    commits: [
      { id: 'c1', branch: 'main', message: 'init', parents: [], shared: true },
      { id: 'c2', branch: 'main', message: 'add config', parents: ['c1'], shared: true },
    ],
    branches: { main: 'c2' },
    head: 'main',
    seq: 3,
    note: 'Repository starts at c2 on main. main is a shared branch.',
    conflict: null,
  };
}

function headCommit(state: GitSimState): SimCommit | undefined {
  const id = state.branches[state.head];
  return state.commits.find((commit) => commit.id === id);
}

export function createBranch(state: GitSimState, name: string): GitSimState {
  if (!/^[a-z][a-z0-9-]{1,30}$/.test(name)) {
    return { ...state, note: 'Branch names in this model use lowercase letters, digits, and hyphens.' };
  }
  if (state.branches[name]) {
    return { ...state, note: `Branch ${name} already exists.` };
  }
  const tip = state.branches[state.head];
  return {
    ...state,
    branches: { ...state.branches, [name]: tip },
    head: name,
    note: `Created ${name} at ${tip} and switched to it. This is a pointer move in the model.`,
  };
}

export function switchBranch(state: GitSimState, name: string): GitSimState {
  if (!state.branches[name]) return { ...state, note: `Unknown branch ${name}.` };
  return { ...state, head: name, note: `Switched to ${name} at ${state.branches[name]}.` };
}

export function commitOnHead(state: GitSimState, message: string): GitSimState {
  if (state.conflict) {
    return { ...state, note: 'Resolve the simulated conflict before committing.' };
  }
  const parent = state.branches[state.head];
  const id = `c${state.seq}`;
  const shared = state.head === 'main';
  return {
    ...state,
    seq: state.seq + 1,
    commits: [...state.commits, { id, branch: state.head, message, parents: [parent], shared }],
    branches: { ...state.branches, [state.head]: id },
    note: `Created ${id} on ${state.head}. Shared branches stay append-only in this model.`,
  };
}

export function mergeIntoHead(state: GitSimState, from: string): GitSimState {
  if (!state.branches[from]) return { ...state, note: `Unknown branch ${from}.` };
  if (from === state.head) return { ...state, note: 'Choose a different branch to merge.' };
  const ours = state.branches[state.head];
  const theirs = state.branches[from];
  const oursCommit = state.commits.find((commit) => commit.id === ours);
  const theirsCommit = state.commits.find((commit) => commit.id === theirs);
  const bothEdited =
    Boolean(oursCommit && theirsCommit) &&
    oursCommit!.message.includes('timeout') &&
    theirsCommit!.message.includes('timeout') &&
    ours !== theirs;
  if (bothEdited) {
    return {
      ...state,
      conflict: {
        file: 'src/config.ts',
        ours: 'export const timeoutMs = 2000;',
        theirs: 'export const timeoutMs = 1500;',
      },
      note: 'Simulated merge conflict in src/config.ts. Choose a resolution. This does not edit a real file.',
    };
  }
  const id = `c${state.seq}`;
  return {
    ...state,
    seq: state.seq + 1,
    commits: [
      ...state.commits,
      { id, branch: state.head, message: `merge ${from}`, parents: [ours, theirs], shared: state.head === 'main' },
    ],
    branches: { ...state.branches, [state.head]: id },
    note: `Created merge commit ${id} with parents ${ours} and ${theirs}. Original commits keep their IDs.`,
  };
}

export function resolveConflict(state: GitSimState, resolution: string): GitSimState {
  if (!state.conflict) return { ...state, note: 'There is no simulated conflict to resolve.' };
  const allowed = ['export const timeoutMs = 2000;', 'export const timeoutMs = 1500;', 'export const timeoutMs = 1800;'];
  if (!allowed.includes(resolution)) {
    return { ...state, note: 'Pick one of the listed resolutions. Do not invent a silent auto-merge.' };
  }
  const from = Object.keys(state.branches).find((name) => name !== state.head && state.commits.some((c) => c.id === state.branches[name] && c.message.includes('timeout')));
  const ours = state.branches[state.head];
  const theirs = from ? state.branches[from] : ours;
  const id = `c${state.seq}`;
  return {
    ...state,
    seq: state.seq + 1,
    conflict: null,
    commits: [
      ...state.commits,
      {
        id,
        branch: state.head,
        message: `merge resolved: ${resolution}`,
        parents: [ours, theirs],
        shared: state.head === 'main',
      },
    ],
    branches: { ...state.branches, [state.head]: id },
    note: `Recorded resolution "${resolution}" in merge commit ${id}. A real Git conflict still needs an edited file, git add, and merge or rebase continue.`,
  };
}

export function rebasePrivateOntoMain(state: GitSimState): GitSimState {
  if (state.head === 'main') {
    return { ...state, note: 'Do not rebase shared main in this model. Switch to a private feature branch first.' };
  }
  const current = headCommit(state);
  if (!current || current.shared) {
    return { ...state, note: 'This commit is marked shared. Rebase would rewrite history teammates may already have.' };
  }
  const id = `c${state.seq}`;
  const mainTip = state.branches.main;
  return {
    ...state,
    seq: state.seq + 1,
    commits: [
      ...state.commits,
      { id, branch: state.head, message: `${current.message} (replayed)`, parents: [mainTip], shared: false },
    ],
    branches: { ...state.branches, [state.head]: id },
    note: `Replayed private work as ${id} onto ${mainTip}. The new ID is intentional. Real rebase also creates new commit IDs.`,
  };
}

export function revertOnMain(state: GitSimState, commitId: string): GitSimState {
  if (state.head !== 'main') {
    return { ...state, note: 'Switch to main to practice a shared-branch revert.' };
  }
  const target = state.commits.find((commit) => commit.id === commitId);
  if (!target) return { ...state, note: `Unknown commit ${commitId}.` };
  const id = `c${state.seq}`;
  const parent = state.branches.main;
  return {
    ...state,
    seq: state.seq + 1,
    commits: [
      ...state.commits,
      { id, branch: 'main', message: `revert ${commitId}`, parents: [parent], shared: true },
    ],
    branches: { ...state.branches, main: id },
    note: `Created inverse commit ${id}. Shared history moved forward. reset plus force-push is not offered for main.`,
  };
}
