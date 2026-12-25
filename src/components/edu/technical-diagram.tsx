import type { DiagramId } from '@/data/curriculum/types';

function Box({
  x,
  y,
  w,
  h,
  title,
  sub,
  stroke = 'var(--border-strong)',
  fill = 'var(--bg-elevated)',
  titleColor = 'var(--text-primary)',
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  stroke?: string;
  fill?: string;
  titleColor?: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill={fill} stroke={stroke} strokeWidth="1.2" />
      <text
        x={x + w / 2}
        y={sub ? y + h / 2 - 4 : y + h / 2 + 4}
        textAnchor="middle"
        fill={titleColor}
        fontSize="11.5"
        fontWeight="600"
        fontFamily="var(--font-sans)"
      >
        {title}
      </text>
      {sub ? (
        <text
          x={x + w / 2}
          y={y + h / 2 + 11}
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          {sub}
        </text>
      ) : null}
    </g>
  );
}

function Arrow({
  x1,
  y1,
  x2,
  y2,
  label,
  color = 'var(--accent)',
  dashed = false,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label?: string;
  color?: string;
  dashed?: boolean;
}) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - 5;
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth="1.4"
        strokeDasharray={dashed ? '4 3' : undefined}
        markerEnd="url(#dfs-arrow)"
      />
      {label ? (
        <text
          x={mx}
          y={my}
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontSize="9.5"
          fontFamily="var(--font-mono)"
        >
          {label}
        </text>
      ) : null}
    </g>
  );
}

function SvgCanvas({
  viewBox = '0 0 680 210',
  label,
  children,
}: {
  viewBox?: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={label}
      className="h-auto w-full min-w-[560px] select-none"
    >
      <defs>
        <marker
          id="dfs-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
      </defs>
      {children}
    </svg>
  );
}

function renderDiagram(id: DiagramId) {
  switch (id) {
    case 'memory-hierarchy':
      return (
        <SvgCanvas label="Memory hierarchy from CPU registers down to cross-region network">
          {[
            { x: 240, y: 12, w: 200, label: 'Registers', sub: '< 0.5 ns · ~1 KB', s: 'var(--status-ok)' },
            { x: 195, y: 46, w: 290, label: 'L1 / L2 / L3 SRAM Cache', sub: '1–15 ns · KB–tens of MB', s: 'var(--accent-secondary)' },
            { x: 145, y: 80, w: 390, label: 'Main Memory (DRAM)', sub: '~100 ns · GBs · volatile', s: 'var(--accent)' },
            { x: 95, y: 114, w: 490, label: 'NVMe SSD Storage', sub: '~100 µs random · TBs · durable', s: 'var(--status-warn)' },
            { x: 45, y: 148, w: 590, label: 'HDD / Object Store / Cross-Region RTT', sub: '10 ms – 150 ms · PBs', s: 'var(--status-danger)' },
          ].map((t) => (
            <Box key={t.label} x={t.x} y={t.y} w={t.w} h={30} title={`${t.label}  —  ${t.sub}`} stroke={t.s} />
          ))}
          <text x="340" y="198" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="var(--font-sans)">
            ↑ Faster &amp; costlier per byte · ↓ Larger, cheaper &amp; orders of magnitude slower
          </text>
        </SvgCanvas>
      );

    case 'littles-law':
      return (
        <SvgCanvas viewBox="0 0 680 185" label="Little's Law queueing system diagram">
          <Box x={24} y={54} w={132} h={56} title="Incoming Load" sub="λ = req / sec" stroke="var(--accent-secondary)" />
          <Arrow x1={156} y1={82} x2={222} y2={82} label="arrival λ" />
          <rect x={226} y={32} width={228} height={100} rx="8" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1.4" strokeDasharray="5 3" />
          <text x="340" y="52" textAnchor="middle" fill="var(--accent)" fontSize="11" fontWeight="600" fontFamily="var(--font-sans)">
            System / Worker Pool
          </text>
          <text x="340" y="84" textAnchor="middle" fill="var(--text-primary)" fontSize="16" fontWeight="700" fontFamily="var(--font-mono)">
            L = λ × W
          </text>
          <text x="340" y="106" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="var(--font-mono)">
            avg concurrency = rate × latency
          </text>
          <Arrow x1={454} y1={82} x2={522} y2={82} label="departure" />
          <Box x={524} y={54} w={132} h={56} title="Completed" sub="avg stay W (sec)" stroke="var(--status-ok)" />
          <text x="340" y="160" textAnchor="middle" fill="var(--text-secondary)" fontSize="10.5" fontFamily="var(--font-mono)">
            Example: 1,000 req/s × 0.08 s avg latency = 80 concurrent in-flight requests
          </text>
        </SvgCanvas>
      );

    case 'virtual-memory-paging':
      return (
        <SvgCanvas viewBox="0 0 680 195" label="Virtual address translation via TLB and page table to physical RAM">
          <Box x={20} y={64} w={128} h={56} title="Process CPU" sub="VA: 0x0040_1208" stroke="var(--accent)" />
          <Arrow x1={148} y1={92} x2={194} y2={92} label="VPN" />
          <Box x={198} y={32} w={130} h={48} title="TLB Cache" sub="~1 ns fast lookup" stroke="var(--status-ok)" />
          <Box x={198} y={108} w={130} h={48} title="Page Table" sub="DRAM (~100 ns)" stroke="var(--status-warn)" />
          <Arrow x1={263} y1={80} x2={263} y2={106} label="miss" color="var(--status-warn)" dashed />
          <Arrow x1={328} y1={56} x2={416} y2={76} label="PFN hit" color="var(--status-ok)" />
          <Arrow x1={328} y1={132} x2={416} y2={104} label="PFN" color="var(--status-warn)" />
          <Box x={420} y={54} w={120} h={66} title="Physical RAM" sub="4 KB Frame" stroke="var(--accent-secondary)" />
          <Arrow x1={540} y1={102} x2={568} y2={128} label="fault" color="var(--status-danger)" dashed />
          <Box x={548} y={130} w={116} h={48} title="NVMe Swap" sub="~100 µs disk" stroke="var(--status-danger)" />
          <text x="340" y="182" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="var(--font-sans)">
            Each process gets an isolated virtual address space; hardware MMU + OS kernel enforce protection.
          </text>
        </SvgCanvas>
      );

    case 'web-request-lifecycle':
      return (
        <SvgCanvas viewBox="0 0 680 180" label="Browser to database request lifecycle with DNS, TCP, TLS, HTTP">
          <Box x={16} y={52} w={86} h={52} title="Browser" sub="HTTP/3" stroke="var(--accent-secondary)" />
          <Arrow x1={102} y1={78} x2={126} y2={78} />
          <Box x={128} y={52} w={82} h={52} title="DNS" sub="IP lookup" stroke="var(--status-warn)" />
          <Arrow x1={210} y1={78} x2={234} y2={78} />
          <Box x={236} y={52} w={82} h={52} title="Edge CDN" sub="TLS term" stroke="var(--accent)" />
          <Arrow x1={318} y1={78} x2={342} y2={78} />
          <Box x={344} y={52} w={82} h={52} title="Load Bal" sub="L4 / L7" stroke="var(--accent)" />
          <Arrow x1={426} y1={78} x2={450} y2={78} />
          <Box x={452} y={52} w={92} h={52} title="App API" sub="Auth + Logic" stroke="var(--status-ok)" />
          <Arrow x1={544} y1={66} x2={572} y2={48} label="hit" />
          <Arrow x1={544} y1={90} x2={572} y2={112} label="miss" />
          <Box x={574} y={20} w={90} h={42} title="Redis" sub="< 1 ms" stroke="var(--accent-secondary)" />
          <Box x={574} y={96} w={90} h={42} title="Postgres" sub="2–15 ms" stroke="var(--status-warn)" />
          <text x="340" y="160" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="var(--font-mono)">
            DNS → TCP SYN/SYN-ACK/ACK → TLS 1.3 (1-RTT) → HTTP Request → Cache/DB → Response
          </text>
        </SvgCanvas>
      );

    case 'rate-limiter-bucket':
      return (
        <SvgCanvas viewBox="0 0 680 185" label="Token bucket rate limiter with idempotency key guard">
          <Box x={20} y={58} w={122} h={56} title="Client Retries" sub="Idempotency-Key" stroke="var(--status-warn)" />
          <Arrow x1={142} y1={86} x2={192} y2={86} />
          <Box x={196} y={38} w={164} h={96} title="Token Bucket (Redis)" sub="refill r/s · burst B" stroke="var(--accent)" />
          <Arrow x1={360} y1={62} x2={430} y2={46} label="tokens ≥ 1" color="var(--status-ok)" />
          <Arrow x1={360} y1={110} x2={430} y2={126} label="empty" color="var(--status-danger)" dashed />
          <Box x={434} y={20} w={222} h={54} title="Atomic DB Txn + Key Check" sub="UNIQUE(idempotency_key)" stroke="var(--status-ok)" />
          <Box x={434} y={100} w={222} h={54} title="HTTP 429 Too Many Requests" sub="Retry-After header" stroke="var(--status-danger)" />
          <text x="340" y="172" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="var(--font-sans)">
            Lua script updates bucket atomically; unique DB constraint prevents duplicate side effects on retry.
          </text>
        </SvgCanvas>
      );

    case 'load-balancer-tiers':
      return (
        <SvgCanvas viewBox="0 0 680 185" label="L4 and L7 load balancers distributing traffic across healthy AZ replicas">
          <Box x={20} y={64} w={110} h={54} title="Clients" sub="TLS traffic" stroke="var(--accent-secondary)" />
          <Arrow x1={130} y1={91} x2={176} y2={91} />
          <Box x={180} y={64} w={116} h={54} title="L4/L7 LB" sub="Health checks" stroke="var(--accent)" />
          <Arrow x1={296} y1={74} x2={372} y2={38} label="AZ-a" />
          <Arrow x1={296} y1={91} x2={372} y2={91} label="AZ-b" />
          <Arrow x1={296} y1={108} x2={372} y2={144} label="draining" color="var(--status-danger)" dashed />
          <Box x={376} y={16} w={132} h={42} title="API Pod 1" sub="/readyz: 200 OK" stroke="var(--status-ok)" />
          <Box x={376} y={70} w={132} h={42} title="API Pod 2" sub="/readyz: 200 OK" stroke="var(--status-ok)" />
          <Box x={376} y={124} w={132} h={42} title="API Pod 3" sub="/readyz: 503" stroke="var(--status-danger)" />
          <Box x={542} y={54} w={118} h={74} title="Shared State" sub="DB / Redis" stroke="var(--status-warn)" />
          <Arrow x1={508} y1={37} x2={540} y2={74} />
          <Arrow x1={508} y1={91} x2={540} y2={91} />
        </SvgCanvas>
      );

    case 'btree-vs-lsm':
      return (
        <SvgCanvas viewBox="0 0 680 190" label="Comparison of B+Tree in-place leaf lookups versus LSM-Tree memtable and SSTable compaction">
          <rect x={16} y={16} width={312} height={152} rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x="172" y="38" textAnchor="middle" fill="var(--accent)" fontSize="11.5" fontWeight="600" fontFamily="var(--font-sans)">
            B+Tree (Read-Optimized)
          </text>
          <Box x={118} y={50} w={108} h={28} title="Root [50]" stroke="var(--accent)" />
          <Arrow x1={146} y1={78} x2={98} y2={100} />
          <Arrow x1={198} y1={78} x2={244} y2={100} />
          <Box x={42} y={102} w={104} h={28} title="Leaf 10..49" stroke="var(--status-ok)" />
          <Box x={198} y={102} w={104} h={28} title="Leaf 50..99" stroke="var(--status-ok)" />
          <Arrow x1={146} y1={116} x2={196} y2={116} label="→" color="var(--status-ok)" />
          <text x="172" y="152" textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
            In-place 8 KB pages · O(log N) lookups
          </text>

          <rect x={352} y={16} width={312} height={152} rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x="508" y="38" textAnchor="middle" fill="var(--accent-secondary)" fontSize="11.5" fontWeight="600" fontFamily="var(--font-sans)">
            LSM-Tree (Write-Optimized)
          </text>
          <Box x={374} y={52} w={92} h={32} title="WAL + Mem" sub="RAM append" stroke="var(--status-ok)" />
          <Arrow x1={466} y1={68} x2={494} y2={68} />
          <Box x={496} y={52} w={68} h={32} title="L0 SST" sub="flush" stroke="var(--status-warn)" />
          <Arrow x1={564} y1={68} x2={584} y2={68} />
          <Box x={586} y={52} w={64} h={32} title="L1..Ln" sub="compact" stroke="var(--accent-secondary)" />
          <Box x={392} y={102} w={236} h={28} title="Bloom Filters skip missing SSTables" stroke="var(--accent)" />
          <text x="508" y="152" textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
            Sequential writes · background compaction
          </text>
        </SvgCanvas>
      );

    case 'mvcc-versions':
      return (
        <SvgCanvas viewBox="0 0 680 185" label="MVCC row versions allowing concurrent snapshot reads without blocking writers">
          <Box x={20} y={30} w={156} h={46} title="Reader Txn (snap=10)" sub="reads v1 safely" stroke="var(--status-ok)" />
          <Box x={20} y={104} w={156} h={46} title="Writer Txn (xid=14)" sub="appends v2 + WAL" stroke="var(--status-warn)" />
          <Arrow x1={176} y1={53} x2={252} y2={53} label="visible" color="var(--status-ok)" />
          <Arrow x1={176} y1={127} x2={252} y2={127} label="append" color="var(--status-warn)" />
          <Box x={256} y={26} w={180} h={54} title="Row v1: balance=500" sub="xmin=8, xmax=14" stroke="var(--accent-secondary)" />
          <Box x={256} y={100} w={180} h={54} title="Row v2: balance=400" sub="xmin=14, xmax=∞" stroke="var(--status-warn)" />
          <Box x={476} y={62} w={180} h={60} title="VACUUM / GC" sub="reclaims dead tuples" stroke="var(--accent)" />
          <Arrow x1={436} y1={58} x2={474} y2={84} dashed />
          <text x="340" y="174" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="var(--font-sans)">
            Readers never block writers; long-running snapshots stall dead-tuple cleanup and bloat storage.
          </text>
        </SvgCanvas>
      );

    case 'cache-aside-stampede':
      return (
        <SvgCanvas viewBox="0 0 680 185" label="Cache-aside miss path protected by singleflight request coalescing">
          <Box x={20} y={58} w={122} h={56} title="500 Req Burst" sub="hot key expired" stroke="var(--status-danger)" />
          <Arrow x1={142} y1={86} x2={188} y2={86} />
          <Box x={192} y={58} w={132} h={56} title="Redis Cache" sub="MISS (TTL + jitter)" stroke="var(--accent-secondary)" />
          <Arrow x1={324} y1={86} x2={372} y2={86} label="coalesce" />
          <Box x={376} y={58} w={132} h={56} title="Singleflight" sub="1 leader fetches" stroke="var(--status-ok)" />
          <Arrow x1={508} y1={86} x2={554} y2={86} label="1 query" />
          <Box x={558} y={58} w={102} h={56} title="Postgres" sub="protected" stroke="var(--accent)" />
          <text x="340" y="152" textAnchor="middle" fill="var(--text-secondary)" fontSize="10.5" fontFamily="var(--font-mono)">
            Without coalescing: 500 identical DB queries · With singleflight: 1 DB query fills cache for all 500
          </text>
        </SvgCanvas>
      );

    case 'quorum-replication':
      return (
        <SvgCanvas viewBox="0 0 680 190" label="Quorum read and write intersection across N equals 3 replicas">
          <Box x={20} y={64} w={118} h={56} title="Coordinator" sub="N=3, W=2, R=2" stroke="var(--accent)" />
          <Arrow x1={138} y1={72} x2={244} y2={38} label="W ack 1" color="var(--status-ok)" />
          <Arrow x1={138} y1={92} x2={244} y2={92} label="W ack 2" color="var(--status-ok)" />
          <Arrow x1={138} y1={112} x2={244} y2={146} label="partitioned" color="var(--status-danger)" dashed />
          <Box x={248} y={16} w={140} h={42} title="Replica A (v4)" sub="fresh" stroke="var(--status-ok)" />
          <Box x={248} y={71} w={140} h={42} title="Replica B (v4)" sub="fresh (overlap!)" stroke="var(--accent-secondary)" />
          <Box x={248} y={126} w={140} h={42} title="Replica C (v3)" sub="stale" stroke="var(--status-danger)" />
          <Box x={432} y={48} w={224} h={84} title="W + R > N Guarantee" sub="2 + 2 = 4 > 3 ⇒ sees v4" stroke="var(--accent-secondary)" />
          <Arrow x1={388} y1={92} x2={430} y2={92} color="var(--accent-secondary)" />
        </SvgCanvas>
      );

    case 'raft-election':
      return (
        <SvgCanvas viewBox="0 0 680 190" label="Raft leader election and monotonically increasing fencing tokens preventing split brain">
          <Box x={20} y={24} w={162} h={50} title="Old Leader (Term 4)" sub="GC stall · paused" stroke="var(--status-danger)" />
          <Box x={20} y={108} w={162} h={50} title="New Leader (Term 5)" sub="elected by majority" stroke="var(--status-ok)" />
          <Arrow x1={182} y1={49} x2={312} y2={82} label="write token=4" color="var(--status-danger)" dashed />
          <Arrow x1={182} y1={133} x2={312} y2={106} label="write token=5" color="var(--status-ok)" />
          <Box x={316} y={56} w={172} h={76} title="Storage Engine" sub="lastToken = 5" stroke="var(--accent)" />
          <Box x={522} y={28} w={138} h={46} title="Reject token=4" sub="4 < 5 (fenced!)" stroke="var(--status-danger)" />
          <Box x={522} y={110} w={138} h={46} title="Commit token=5" sub="durable log" stroke="var(--status-ok)" />
          <Arrow x1={488} y1={78} x2={520} y2={54} color="var(--status-danger)" dashed />
          <Arrow x1={488} y1={112} x2={520} y2={132} color="var(--status-ok)" />
        </SvgCanvas>
      );

    case 'llm-kv-cache':
      return (
        <SvgCanvas viewBox="0 0 680 190" label="LLM inference pipeline showing compute-bound prefill and memory-bandwidth-bound decode with KV cache">
          <Box x={18} y={56} w={122} h={58} title="Prompt Tokens" sub="1,000+ input tok" stroke="var(--accent-secondary)" />
          <Arrow x1={140} y1={85} x2={176} y2={85} />
          <Box x={178} y={40} w={146} h={90} title="Prefill Phase" sub="compute-bound · TTFT" stroke="var(--accent)" />
          <Arrow x1={324} y1={85} x2={364} y2={85} label="store K,V" />
          <Box x={366} y={26} w={126} h={46} title="GPU HBM KV Cache" sub="PagedAttention" stroke="var(--status-warn)" />
          <Box x={366} y={96} w={126} h={54} title="Decode Loop" sub="mem-bw bound · TPOT" stroke="var(--status-ok)" />
          <Arrow x1={429} y1={72} x2={429} y2={95} color="var(--status-warn)" />
          <Arrow x1={492} y1={123} x2={536} y2={123} label="stream" />
          <Box x={538} y={96} w={122} h={54} title="SSE Output" sub="token by token" stroke="var(--accent-secondary)" />
        </SvgCanvas>
      );

    case 'adr-lifecycle':
      return (
        <SvgCanvas viewBox="0 0 680 165" label="Architecture Decision Record workflow from context and options to accepted decision">
          <Box x={16} y={48} w={116} h={58} title="1. Context" sub="scale + limits" stroke="var(--accent-secondary)" />
          <Arrow x1={132} y1={77} x2={156} y2={77} />
          <Box x={158} y={48} w={116} h={58} title="2. Options" sub="2–3 real choices" stroke="var(--accent)" />
          <Arrow x1={274} y1={77} x2={298} y2={77} />
          <Box x={300} y={48} w={116} h={58} title="3. Decision" sub="explicit pick" stroke="var(--status-ok)" />
          <Arrow x1={416} y1={77} x2={440} y2={77} />
          <Box x={442} y={48} w={116} h={58} title="4. Trade-offs" sub="what gets worse" stroke="var(--status-warn)" />
          <Arrow x1={558} y1={77} x2={582} y2={77} />
          <Box x={584} y={48} w={80} h={58} title="5. Revisit" sub="trigger" stroke="var(--status-danger)" />
          <text x="340" y="138" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="var(--font-sans)">
            Good ADRs stay short, live in Git alongside code, and record why rejected options lost.
          </text>
        </SvgCanvas>
      );
  }
}

export function TechnicalDiagram({
  id,
  caption,
}: {
  id: DiagramId;
  caption?: string;
}) {
  return (
    <figure className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="p-3 md:p-4 overflow-x-auto">{renderDiagram(id)}</div>
      {caption ? (
        <figcaption className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs text-[var(--text-secondary)]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
