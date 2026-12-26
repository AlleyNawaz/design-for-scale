import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DsLabGuide } from './ds-lab-guide';

const STORAGE_MAP = {
  uploads: { pick: 'Object Storage (S3 / Blob / GCS)', why: 'Unlimited media/backups over HTTP with lifecycle tiering and cheap durability.' },
  dbvol: { pick: 'Block Storage (EBS / Managed Disks / Persistent Disk)', why: 'Low-latency random IOPS attached directly to one VM or DB node.' },
  shared: { pick: 'File Storage (EFS / Azure Files / Filestore)', why: 'Shared POSIX NFS mount read/written concurrently across multiple compute nodes.' },
} as const;

const DB_MAP = {
  orders: { pick: 'Managed Relational (RDS PostgreSQL / Azure SQL / Cloud SQL)', why: 'ACID transactions, joins, and foreign-key integrity.' },
  cart: { pick: 'Key-Value / Document (DynamoDB / Cosmos DB / Firestore)', why: 'Low-latency partition-key lookups with horizontal scaling.' },
  bi: { pick: 'Data Warehouse (Redshift / Synapse / BigQuery)', why: 'Columnar OLAP scans aggregating billions of historical rows.' },
} as const;

export function CloudStorageDbLab() {
  const [stWork, setStWork] = useState<keyof typeof STORAGE_MAP>('uploads');
  const [dbWork, setDbWork] = useState<keyof typeof DB_MAP>('orders');

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="font-semibold">Cloud Storage Selector</div>
        <div className="flex flex-wrap gap-2">
          {([['uploads', 'User Uploads & Backups'], ['dbvol', 'Primary DB Volume'], ['shared', 'Shared Multi-Pod POSIX']] as const).map(([k, lbl]) => (
            <Button key={k} size="sm" variant={stWork === k ? 'primary' : 'secondary'} onClick={() => setStWork(k)}>{lbl}</Button>
          ))}
        </div>
        <div role="status" aria-live="polite" className="mt-1">
          <Badge tone="accent">{STORAGE_MAP[stWork].pick}</Badge>
          <p className="mt-1 text-[var(--text-secondary)]">{STORAGE_MAP[stWork].why}</p>
        </div>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="font-semibold">Managed Database Selector</div>
        <div className="flex flex-wrap gap-2">
          {([['orders', 'Financial Orders (ACID)'], ['cart', 'Key-Value Cart / Session'], ['bi', 'Executive Analytics (OLAP)']] as const).map(([k, lbl]) => (
            <Button key={k} size="sm" variant={dbWork === k ? 'primary' : 'secondary'} onClick={() => setDbWork(k)}>{lbl}</Button>
          ))}
        </div>
        <div>
          <Badge tone="ok">{DB_MAP[dbWork].pick}</Badge>
          <p className="mt-1 text-[var(--text-secondary)]">{DB_MAP[dbWork].why}</p>
        </div>
      </div>

      <DsLabGuide
        objective="Match real application access patterns to Object, Block, or File storage and to Relational, NoSQL, or Warehouse databases."
        caveat="Similarly named services across AWS, Azure, and GCP differ in pricing, consistency defaults, and HA limits."
        experiments={[
          'Test all 3 storage workloads and compare random IOPS vs HTTP object API vs shared POSIX.',
          'Compare OLTP relational orders against OLAP columnar BI analytics.',
        ]}
        exercises={[
          { q: 'Why not run PostgreSQL data files directly on S3 Object Storage?', solution: 'Object storage lacks POSIX in-place byte overwrites and low-latency random block IOPS.' },
          { q: 'Do managed DB replicas replace backups?', solution: 'No! Accidental DROP TABLE replicates immediately; automated PITR backups protect against logical errors.' },
          { q: 'When does File Storage beat Object Storage?', solution: 'When legacy or multi-node apps require a concurrent POSIX filesystem mount.' },
        ]}
      />
    </div>
  );
}
