import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/field';
import {
  evaluateEducationalSql,
  resultsMatch,
  SQL_EVALUATOR_LABEL,
  SQL_EVALUATOR_LIMITS,
  SQL_FIXTURE,
} from '@/domain/data-platform';
import {
  beginTx,
  btreeDelete,
  btreeHeight,
  btreeInsert,
  btreeLeafKeys,
  btreeSearch,
  buildSlottedPage,
  commitTx,
  createBPlusTree,
  createMvccDb,
  createReplicaCluster,
  createWalState,
  DATABASE_COURSE_MODULES,
  DATABASE_INTERVIEW_PROMPTS,
  DATABASE_JOURNEY,
  DATABASE_LESSON_LINKS,
  DATABASE_PATHS,
  DATABASE_REFERENCES,
  DATABASE_REFERENCES_VERIFIED_ON,
  DATABASE_SIMULATION_LABEL,
  DATABASE_SQL_LABS,
  DIAGNOSIS_EXERCISES,
  failPrimary,
  failoverReplica,
  gradeDiagnosis,
  loadDatabaseEngineeringProgress,
  masteryFromDatabaseEngineering,
  MVCC_MODEL_LABEL,
  planOrderLookup,
  readTx,
  replicaRead,
  replicaTick,
  replicaWrite,
  rollbackTx,
  sampleShardKeys,
  saveDatabaseEngineeringProgress,
  SCHEMA_DESIGN_EXERCISES,
  shardDistribution,
  simulateConnectionPool,
  walCheckpoint,
  walCommit,
  walCrashRecover,
  walWrite,
  writeTx,
  type BPlusTree,
  type DatabaseEngineeringProgress,
  type IsolationLevel,
  type MvccDb,
  type ReplicaCluster,
} from '@/domain/database-engineering';

const SECTIONS = [
  'Learn',
  'SQL',
  'Storage',
  'Index',
  'Plans',
  'Transactions',
  'Pool',
  'Replication',
  'Sharding',
  'Diagnose',
  'Paths',
  'Interview',
  'Sources',
] as const;

type Section = (typeof SECTIONS)[number];

const selectClass =
  'h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-sm';

function markLab(progress: DatabaseEngineeringProgress, id: string): DatabaseEngineeringProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function DatabaseEngineeringView({
  onOpenLesson,
  onOpenLab,
  onOpenCase,
  onOpenStudio,
  onOpenData,
  onOpenSre,
  onOpenSecurity,
  onOpenNotes,
  onOpenCurriculum,
  onOpenInterviews,
  onOpenPlayground,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: 'sql-mvcc-lab' | 'btree-acid' | 'storage-sharding-lab' | 'stampede-cdn-lab') => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenData: () => void;
  onOpenSre: () => void;
  onOpenSecurity: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
  onOpenPlayground: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [progress, setProgress] = useState<DatabaseEngineeringProgress>(() => loadDatabaseEngineeringProgress());
  const mastery = masteryFromDatabaseEngineering(progress);

  const persist = (next: DatabaseEngineeringProgress) => {
    setProgress(next);
    saveDatabaseEngineeringProgress(next);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Database engineering</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Learn relational design, SQL, storage, indexes, plans, transactions, pooling, replication, and sharding.
              Labs are educational simulations. They do not run PostgreSQL, MySQL, or a production database.
            </p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Database engineering sections">
          {SECTIONS.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={section === item}
              onClick={() => setSection(item)}
              className={`pressable rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium ${
                section === item
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-4 text-sm">
          {section === 'Learn' ? (
            <LearnSection
              onOpenLesson={onOpenLesson}
              onOpenLab={onOpenLab}
              onOpenCase={onOpenCase}
              onOpenStudio={onOpenStudio}
              onOpenData={onOpenData}
              onOpenSre={onOpenSre}
              onOpenSecurity={onOpenSecurity}
              onOpenNotes={onOpenNotes}
              onOpenCurriculum={onOpenCurriculum}
              onOpenPlayground={onOpenPlayground}
            />
          ) : null}
          {section === 'SQL' ? (
            <SqlSection
              solved={progress.solvedSqlIds}
              onSolved={(id) => persist({ ...markLab(progress, 'sql'), solvedSqlIds: progress.solvedSqlIds.includes(id) ? progress.solvedSqlIds : [...progress.solvedSqlIds, id] })}
              onOpenLab={onOpenLab}
              onOpenData={onOpenData}
            />
          ) : null}
          {section === 'Storage' ? <StorageSection onComplete={() => persist(markLab(progress, 'storage'))} /> : null}
          {section === 'Index' ? (
            <IndexSection
              onComplete={() => persist({ ...markLab(progress, 'index'), btreeCompleted: true })}
            />
          ) : null}
          {section === 'Plans' ? <PlanSection onComplete={() => persist(markLab(progress, 'plans'))} /> : null}
          {section === 'Transactions' ? (
            <TransactionSection onComplete={() => persist({ ...markLab(progress, 'mvcc'), mvccCompleted: true })} />
          ) : null}
          {section === 'Pool' ? <PoolSection onComplete={() => persist(markLab(progress, 'pool'))} /> : null}
          {section === 'Replication' ? <ReplicationSection onComplete={() => persist(markLab(progress, 'replication'))} /> : null}
          {section === 'Sharding' ? <ShardingSection onComplete={() => persist(markLab(progress, 'sharding'))} /> : null}
          {section === 'Diagnose' ? (
            <DiagnoseSection
              onScore={(correct) =>
                persist({
                  ...markLab(progress, 'diagnose'),
                  diagnosisAttempts: progress.diagnosisAttempts + 1,
                  diagnosisCorrect: progress.diagnosisCorrect + (correct ? 1 : 0),
                })
              }
            />
          ) : null}
          {section === 'Paths' ? <PathsSection onOpenCurriculum={onOpenCurriculum} /> : null}
          {section === 'Interview' ? <InterviewSection onOpenInterviews={onOpenInterviews} /> : null}
          {section === 'Sources' ? <SourcesSection /> : null}
        </div>
      </div>
    </div>
  );
}

function LearnSection({
  onOpenLesson,
  onOpenLab,
  onOpenCase,
  onOpenStudio,
  onOpenData,
  onOpenSre,
  onOpenSecurity,
  onOpenNotes,
  onOpenCurriculum,
  onOpenPlayground,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: 'sql-mvcc-lab' | 'btree-acid' | 'storage-sharding-lab' | 'stampede-cdn-lab') => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenData: () => void;
  onOpenSre: () => void;
  onOpenSecurity: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenPlayground: () => void;
}) {
  const [moduleId, setModuleId] = useState(DATABASE_COURSE_MODULES[0].id);
  const selected = DATABASE_COURSE_MODULES.find((item) => item.id === moduleId) ?? DATABASE_COURSE_MODULES[0];
  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Learning journey</h2>
        <ol className="mt-2 list-decimal pl-5 text-[var(--text-secondary)]">
          {DATABASE_JOURNEY.map((item) => <li key={item}>{item}</li>)}
        </ol>
        <p className="mt-3 text-[var(--text-secondary)]">{DATABASE_SIMULATION_LABEL}</p>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Published lessons</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {DATABASE_LESSON_LINKS.map((lesson) => (
            <Button key={lesson.id} size="sm" variant="secondary" onClick={() => onOpenLesson(lesson.id)}>
              {lesson.id} {lesson.title}
            </Button>
          ))}
        </div>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Course modules</h2>
        <Field label="Module">
          <select className={selectClass} value={moduleId} onChange={(event) => setModuleId(event.target.value)}>
            {DATABASE_COURSE_MODULES.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </Field>
        <h3 className="mt-3 font-semibold">{selected.title}</h3>
        <p className="mt-2">{selected.simple}</p>
        <p className="mt-2 text-[var(--text-secondary)]">{selected.technical}</p>
        <p className="mt-2 text-xs text-[var(--text-muted)]">Diagram: {selected.diagram.join(' -> ')}</p>
        <p className="mt-2">{selected.example}</p>
        <ul className="mt-2 list-disc pl-5 text-[var(--text-secondary)]">
          {selected.steps.map((step) => <li key={step}>{step}</li>)}
        </ul>
        <p className="mt-2"><strong>Exercise.</strong> {selected.exercise}</p>
        <p className="mt-1"><strong>Common mistakes.</strong> {selected.mistakes.join(' ')}</p>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Schema design exercises</h2>
        <ul className="mt-2 flex flex-col gap-2">
          {SCHEMA_DESIGN_EXERCISES.map((item) => (
            <li key={item.id}><strong>{item.title}.</strong> {item.prompt}</li>
          ))}
        </ul>
      </section>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => onOpenLab('sql-mvcc-lab')}>Open existing SQL and MVCC lab</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenLab('btree-acid')}>Open existing B+ tree lab</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenLab('storage-sharding-lab')}>Open existing storage and sharding lab</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenLab('stampede-cdn-lab')}>Open existing cache stampede lab</Button>
        <Button size="sm" variant="secondary" onClick={onOpenData}>Open data platform</Button>
        <Button size="sm" variant="secondary" onClick={onOpenSre}>Open SRE operations</Button>
        <Button size="sm" variant="secondary" onClick={onOpenSecurity}>Open security engineering</Button>
        <Button size="sm" variant="secondary" onClick={onOpenPlayground}>Open architecture workbench</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-postgres-standby')}>Open PostgreSQL standby case</Button>
        <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Project Studio</Button>
        <Button size="sm" variant="secondary" onClick={onOpenNotes}>Open notes and bookmarks</Button>
        <Button size="sm" variant="secondary" onClick={onOpenCurriculum}>Open curriculum</Button>
      </div>
    </>
  );
}

function SqlSection({
  solved,
  onSolved,
  onOpenLab,
  onOpenData,
}: {
  solved: string[];
  onSolved: (id: string) => void;
  onOpenLab: (labId: 'sql-mvcc-lab' | 'btree-acid' | 'storage-sharding-lab' | 'stampede-cdn-lab') => void;
  onOpenData: () => void;
}) {
  const [labId, setLabId] = useState(DATABASE_SQL_LABS[0].id);
  const lab = DATABASE_SQL_LABS.find((item) => item.id === labId) ?? DATABASE_SQL_LABS[0];
  const [sql, setSql] = useState(lab.solution);
  const [message, setMessage] = useState('');
  const [rows, setRows] = useState<Array<Record<string, string | number | null>>>([]);

  const run = () => {
    if (lab.sqliteOnly) {
      setMessage('This recursive CTE is outside the browser evaluator. Expected rows were checked with local sqlite3.');
      setRows([]);
      return;
    }
    const result = evaluateEducationalSql(sql, SQL_FIXTURE);
    if (!result.ok) {
      setMessage(result.error);
      setRows([]);
      return;
    }
    setRows(result.rows);
    if (resultsMatch(result.rows, lab.expected, lab.columns)) {
      setMessage('Result matches the expected rows.');
      onSolved(lab.id);
    } else {
      setMessage('Result did not match the expected rows.');
    }
  };

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">SQL playground</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{SQL_EVALUATOR_LABEL}</p>
      <ul className="mt-2 list-disc pl-5 text-[var(--text-secondary)]">
        {SQL_EVALUATOR_LIMITS.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <Field label="Exercise">
        <select
          className={`${selectClass} mt-2`}
          value={lab.id}
          onChange={(event) => {
            const next = DATABASE_SQL_LABS.find((item) => item.id === event.target.value) ?? DATABASE_SQL_LABS[0];
            setLabId(next.id);
            setSql(next.solution);
            setMessage('');
            setRows([]);
          }}
        >
          {DATABASE_SQL_LABS.map((item) => (
            <option key={item.id} value={item.id}>{item.title}{solved.includes(item.id) ? ' (solved)' : ''}</option>
          ))}
        </select>
      </Field>
      <p className="mt-2">{lab.problem}</p>
      <p className="text-[var(--text-secondary)]">{lab.schema}</p>
      <p className="text-xs text-[var(--text-muted)]">{lab.sample}</p>
      <p className="mt-2 text-xs">Hint: {lab.hints[0]}</p>
      <Textarea className="mt-2" value={sql} onChange={(event) => setSql(event.target.value)} rows={7} aria-label="SQL editor" />
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={run}>Run educational SQL</Button>
        <Button size="sm" variant="secondary" onClick={() => { setSql(''); setRows([]); setMessage('Editor reset. The sample tables were not changed.'); }}>Reset editor</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenLab('sql-mvcc-lab')}>Open existing SQL lab</Button>
        <Button size="sm" variant="secondary" onClick={onOpenData}>Open Step 40 SQL labs</Button>
      </div>
      {message ? <p className="mt-2">{message}</p> : null}
      {rows.length > 0 ? (
        <pre className="mt-2 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{JSON.stringify(rows, null, 2)}</pre>
      ) : null}
      <p className="mt-2 text-[var(--text-secondary)]">{lab.explanation}</p>
      <p className="text-[var(--text-secondary)]">Performance: {lab.performance}</p>
    </section>
  );
}

function StorageSection({ onComplete }: { onComplete: () => void }) {
  const page = useMemo(() => buildSlottedPage([
    { id: 'r1', payload: 'Ada' },
    { id: 'r2', payload: 'Benjamin' },
    { id: 'r3', payload: 'Cy', deleted: true },
  ]), []);
  const [note, setNote] = useState('Write a committed balance, checkpoint, then write an uncommitted balance and recover.');
  const recover = () => {
    let wal = createWalState({ balance: 100 });
    wal = walWrite(wal, 2, 'balance', 80);
    wal = walCommit(wal, 2);
    wal = walCheckpoint(wal);
    wal = walWrite(wal, 3, 'balance', 10);
    const recovered = walCrashRecover(wal);
    setNote(`Crash recovery restored committed balance ${recovered.data.balance}. The uncommitted write was discarded.`);
    onComplete();
  };
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Storage internals lab</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{DATABASE_SIMULATION_LABEL} Page size {page.pageSize} bytes is a teaching size, not a PostgreSQL or InnoDB default.</p>
      <p className="mt-2">Free bytes: {page.freeBytes}. Slots grow from the header. Records are placed from the end of the page.</p>
      <ul className="mt-2 list-disc pl-5">
        {page.slots.map((slot) => (
          <li key={slot.id}>{slot.id} offset {slot.offset} length {slot.length}{slot.deleted ? ' deleted' : ''}</li>
        ))}
      </ul>
      <Button className="mt-3" size="sm" variant="primary" onClick={recover}>Recover after crash</Button>
      <p className="mt-2">{note}</p>
    </section>
  );
}

function IndexSection({ onComplete }: { onComplete: () => void }) {
  const [tree, setTree] = useState<BPlusTree>(() => {
    let next = createBPlusTree();
    for (const key of [10, 20, 30]) next = btreeInsert(next, key, `v${key}`);
    return next;
  });
  const [keyText, setKeyText] = useState('40');
  const [note, setNote] = useState('Teaching B+ tree of order 4. Insert enough keys to force a split.');
  const key = Number(keyText);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">B+ tree index lab</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{DATABASE_SIMULATION_LABEL}</p>
      <Field label="Key">
        <Input value={keyText} onChange={(event) => setKeyText(event.target.value)} aria-label="B+ tree key" />
      </Field>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={() => {
          if (!Number.isInteger(key)) { setNote('Key must be an integer.'); return; }
          const next = btreeInsert(tree, key, `v${key}`);
          setTree(next);
          setNote(`Inserted ${key}. Height ${btreeHeight(next)}. Leaves ${btreeLeafKeys(next).join(', ')}.`);
          onComplete();
        }}>Insert key</Button>
        <Button size="sm" variant="secondary" onClick={() => {
          const found = btreeSearch(tree, key);
          setNote(found.found ? `Found ${key} on path ${found.path.map((item) => `[${item.join(',')}]`).join(' -> ')}` : `Key ${key} is not in the tree.`);
        }}>Search key</Button>
        <Button size="sm" variant="secondary" onClick={() => {
          const next = btreeDelete(tree, key);
          setTree(next);
          setNote(`Deleted ${key} if it was present. Leaves ${btreeLeafKeys(next).join(', ') || 'empty'}.`);
        }}>Delete key</Button>
        <Button size="sm" variant="ghost" onClick={() => {
          let next = createBPlusTree();
          for (const item of [10, 20, 30]) next = btreeInsert(next, item, `v${item}`);
          setTree(next);
          setNote('Reset the teaching tree to keys 10, 20, and 30.');
        }}>Reset tree</Button>
      </div>
      <p className="mt-2">Height {btreeHeight(tree)}. Leaf keys: {btreeLeafKeys(tree).join(', ')}</p>
      <p className="mt-1">{note}</p>
    </section>
  );
}

function PlanSection({ onComplete }: { onComplete: () => void }) {
  const [hasIndex, setHasIndex] = useState(false);
  const [covering, setCovering] = useState(false);
  const planned = planOrderLookup({ customerId: 1, hasIndex, covering });
  const scan = planned.plan.children[0];
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Query plan lab</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{planned.label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant={hasIndex ? 'secondary' : 'primary'} onClick={() => setHasIndex(false)}>No index</Button>
        <Button size="sm" variant={hasIndex ? 'primary' : 'secondary'} onClick={() => { setHasIndex(true); onComplete(); }}>Index on customer_id</Button>
        <Button size="sm" variant={covering ? 'primary' : 'secondary'} onClick={() => setCovering((value) => !value)}>Covering index</Button>
      </div>
      <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">
{`Filter customer_id = 1
Estimated rows ${planned.plan.estimatedRows}
Fixture actual rows ${planned.plan.fixtureActualRows}
-> ${scan.op}
   estimated cost ${scan.estimatedCost}
   ${scan.note}`}
      </pre>
    </section>
  );
}

function TransactionSection({ onComplete }: { onComplete: () => void }) {
  const [isolation, setIsolation] = useState<IsolationLevel>('read-committed');
  const [db, setDb] = useState<MvccDb>(() => createMvccDb({ balance: 100 }));
  const [writer, setWriter] = useState<number | null>(null);
  const [reader, setReader] = useState<number | null>(null);
  const [note, setNote] = useState(MVCC_MODEL_LABEL);

  const reset = () => {
    setDb(createMvccDb({ balance: 100 }));
    setWriter(null);
    setReader(null);
    setNote('Reset the teaching database to balance 100.');
  };

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Transaction and MVCC lab</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{MVCC_MODEL_LABEL}</p>
      <Field label="Reader isolation">
        <select className={selectClass} value={isolation} onChange={(event) => setIsolation(event.target.value as IsolationLevel)}>
          <option value="read-uncommitted">Read uncommitted</option>
          <option value="read-committed">Read committed</option>
          <option value="repeatable-read">Repeatable read</option>
          <option value="serializable">Serializable</option>
        </select>
      </Field>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={() => {
          const started = beginTx(db, 'read-committed');
          const written = writeTx(started.db, started.txId, 'balance', 40);
          setDb(written.db);
          setWriter(started.txId);
          setNote(written.note);
        }}>Writer sets balance 40 and stays open</Button>
        <Button size="sm" variant="secondary" onClick={() => {
          const started = beginTx(db, isolation);
          const seen = readTx(started.db, started.txId, 'balance');
          setDb(started.db);
          setReader(started.txId);
          setNote(`Reader saw ${seen.value}. ${seen.note}`);
          onComplete();
        }}>Start reader and read balance</Button>
        <Button size="sm" variant="secondary" onClick={() => {
          if (writer === null) return;
          const committed = commitTx(db, writer);
          setDb(committed.db);
          setNote(committed.note);
        }}>Commit writer</Button>
        <Button size="sm" variant="secondary" onClick={() => {
          if (writer === null) return;
          const rolled = rollbackTx(db, writer);
          setDb(rolled.db);
          setNote(rolled.note);
        }}>Rollback writer</Button>
        <Button size="sm" variant="ghost" onClick={reset}>Reset transactions</Button>
      </div>
      <p className="mt-2">{note}</p>
      <p className="text-xs text-[var(--text-muted)]">Open reader: {reader ?? 'none'}. Open writer: {writer ?? 'none'}.</p>
    </section>
  );
}

function PoolSection({ onComplete }: { onComplete: () => void }) {
  const [poolSize, setPoolSize] = useState('2');
  const result = simulateConnectionPool({
    poolSize: Number(poolSize) || 1,
    maxConnections: 4,
    acquireTimeout: 2,
    requests: [
      { id: 'r1', arriveAt: 0, holdTicks: 5 },
      { id: 'r2', arriveAt: 0, holdTicks: 5 },
      { id: 'r3', arriveAt: 0, holdTicks: 1 },
    ],
  });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Connection pool lab</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{DATABASE_SIMULATION_LABEL} Database limit is 4. Acquire timeout is 2 ticks.</p>
      <Field label="Pool size">
        <Input value={poolSize} onChange={(event) => { setPoolSize(event.target.value); onComplete(); }} aria-label="Pool size" />
      </Field>
      <p className="mt-2">Effective pool {result.effectivePool}. Peak waiting {result.peakWaiting}.</p>
      <p>Completed: {result.completed.join(', ') || 'none'}.</p>
      <p>Timed out: {result.timedOut.join(', ') || 'none'}.</p>
      <p className="text-[var(--text-secondary)]">{result.note}</p>
    </section>
  );
}

function ReplicationSection({ onComplete }: { onComplete: () => void }) {
  const [cluster, setCluster] = useState<ReplicaCluster>(() => createReplicaCluster('async', 2));
  const [note, setNote] = useState('Asynchronous replica lag is 2 ticks.');
  const read = replicaRead(cluster, 'replica-a');
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Replication lab</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{DATABASE_SIMULATION_LABEL}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={() => {
          setCluster(replicaWrite(cluster, `v${cluster.primaryLog.length + 1}`));
          setNote('Wrote a value on the primary.');
          onComplete();
        }}>Write primary</Button>
        <Button size="sm" variant="secondary" onClick={() => { setCluster(replicaTick(cluster)); setNote('Advanced one tick.'); }}>Tick</Button>
        <Button size="sm" variant="secondary" onClick={() => setCluster(createReplicaCluster('sync', 2))}>Use synchronous mode</Button>
        <Button size="sm" variant="secondary" onClick={() => setCluster(createReplicaCluster('async', 2))}>Use asynchronous mode</Button>
        <Button size="sm" variant="secondary" onClick={() => {
          const failed = failPrimary(cluster);
          const promoted = failoverReplica(failed);
          setCluster(promoted.cluster);
          setNote(`Promoted ${promoted.promoted}. Lost writes: ${promoted.lost.join(', ') || 'none'}.`);
        }}>Fail primary and promote</Button>
        <Button size="sm" variant="ghost" onClick={() => { setCluster(createReplicaCluster('async', 2)); setNote('Reset the replica cluster.'); }}>Reset cluster</Button>
      </div>
      <p className="mt-2">Mode {cluster.mode}. Primary alive: {cluster.primaryAlive ? 'yes' : 'no'}.</p>
      <p>Replica A value: {read.value ?? 'none'}. Stale: {read.stale ? 'yes' : 'no'}.</p>
      <p>{note}</p>
    </section>
  );
}

function ShardingSection({ onComplete }: { onComplete: () => void }) {
  const [shards, setShards] = useState('4');
  const [strategy, setStrategy] = useState<'hash' | 'range'>('hash');
  const keys = sampleShardKeys(24);
  const count = Math.max(1, Number(shards) || 1);
  const distribution = shardDistribution(keys, count, strategy);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Sharding lab</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{DATABASE_SIMULATION_LABEL} Keys are user-1 through user-24. Hash routing uses FNV-1a modulo shard count.</p>
      <Field label="Shard count">
        <Input value={shards} onChange={(event) => { setShards(event.target.value); onComplete(); }} aria-label="Shard count" />
      </Field>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" variant={strategy === 'hash' ? 'primary' : 'secondary'} onClick={() => setStrategy('hash')}>Hash sharding</Button>
        <Button size="sm" variant={strategy === 'range' ? 'primary' : 'secondary'} onClick={() => setStrategy('range')}>Range sharding</Button>
      </div>
      <p className="mt-2">Counts: {distribution.counts.join(', ')}. Hot shard: {distribution.hot === null ? 'none' : distribution.hot}.</p>
      <p className="text-[var(--text-secondary)]">Hash rebalance from {count} to {count + 1} shards moves a deterministic subset of keys. Consistent hashing is available in the engine tests and LES-090.</p>
    </section>
  );
}

function DiagnoseSection({ onScore }: { onScore: (correct: boolean) => void }) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState(0);
  const [note, setNote] = useState('Choose a bottleneck and an optimization.');
  const exercise = DIAGNOSIS_EXERCISES[index];
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Database performance diagnosis</h2>
      <Field label="Scenario">
        <select className={selectClass} value={exercise.id} onChange={(event) => {
          const next = DIAGNOSIS_EXERCISES.findIndex((item) => item.id === event.target.value);
          setIndex(next < 0 ? 0 : next);
          setChoice(0);
          setNote('Choose a bottleneck and an optimization.');
        }}>
          {DIAGNOSIS_EXERCISES.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
      </Field>
      <p className="mt-2">{exercise.scenario}</p>
      <div className="mt-2 flex flex-col gap-2">
        {exercise.options.map((option, optionIndex) => (
          <label key={option} className="flex items-start gap-2">
            <input type="radio" name="diagnosis" checked={choice === optionIndex} onChange={() => setChoice(optionIndex)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
      <Button className="mt-3" size="sm" variant="primary" onClick={() => {
        const graded = gradeDiagnosis(exercise.id, choice);
        setNote(graded.explanation);
        onScore(graded.correct);
      }}>Check diagnosis</Button>
      <p className="mt-2">{note}</p>
    </section>
  );
}

function PathsSection({ onOpenCurriculum }: { onOpenCurriculum: () => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Learning paths</h2>
      <p className="mt-1 text-[var(--text-secondary)]">These paths reuse published lessons. The existing path-database remains the full CRS-13 to CRS-15 path. Completion still uses published lesson progress.</p>
      <ul className="mt-2 list-disc pl-5">
        {DATABASE_PATHS.map((path) => <li key={path.id}>{path.title}: {path.lessons.join(', ')}</li>)}
      </ul>
      <Button className="mt-3" size="sm" variant="secondary" onClick={onOpenCurriculum}>Open curriculum paths</Button>
    </section>
  );
}

function InterviewSection({ onOpenInterviews }: { onOpenInterviews: () => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Interview prompts</h2>
      <div className="mt-3 flex flex-col gap-3">
        {DATABASE_INTERVIEW_PROMPTS.map((item) => (
          <article key={item.question}>
            <h3 className="font-semibold">{item.question}</h3>
            <p className="mt-1 text-[var(--text-secondary)]">{item.answer}</p>
          </article>
        ))}
      </div>
      <Button className="mt-3" size="sm" variant="secondary" onClick={onOpenInterviews}>Open Question Bank</Button>
    </section>
  );
}

function SourcesSection() {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Technical references</h2>
      <p className="mt-1 text-xs text-[var(--text-muted)]">Checked {DATABASE_REFERENCES_VERIFIED_ON}. Essential teaching stays in this app.</p>
      <ul className="mt-3 flex flex-col gap-2">
        {DATABASE_REFERENCES.map((item) => (
          <li key={item.url}>
            <a className="text-[var(--accent)] underline" href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
            <span className="text-[var(--text-secondary)]"> {item.note}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
