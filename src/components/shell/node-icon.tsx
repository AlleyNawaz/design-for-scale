import {
  Boxes,
  Database,
  FileText,
  Gauge,
  Globe,
  HardDrive,
  Layers,
  ListOrdered,
  Network,
  Search,
  Server,
  Shield,
  Zap,
  type LucideProps,
} from 'lucide-react';
import type { NodeKind } from '@/domain/schema';

export function NodeIcon({ kind, ...props }: { kind: NodeKind } & LucideProps) {
  switch (kind) {
    case 'client':
      return <Globe strokeWidth={1.6} {...props} />;
    case 'cdn':
      return <Layers strokeWidth={1.6} {...props} />;
    case 'load_balancer':
      return <Network strokeWidth={1.6} {...props} />;
    case 'api_gateway':
      return <Shield strokeWidth={1.6} {...props} />;
    case 'service':
      return <Server strokeWidth={1.6} {...props} />;
    case 'worker':
      return <Gauge strokeWidth={1.6} {...props} />;
    case 'cache':
      return <Zap strokeWidth={1.6} {...props} />;
    case 'queue':
      return <ListOrdered strokeWidth={1.6} {...props} />;
    case 'database':
      return <Database strokeWidth={1.6} {...props} />;
    case 'replica':
      return <Boxes strokeWidth={1.6} {...props} />;
    case 'object_store':
      return <HardDrive strokeWidth={1.6} {...props} />;
    case 'search':
      return <Search strokeWidth={1.6} {...props} />;
    default:
      return <FileText strokeWidth={1.6} {...props} />;
  }
}
