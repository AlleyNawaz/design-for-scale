import { z } from 'zod';

export const NodeKindSchema = z.enum([
  'client',
  'cdn',
  'load_balancer',
  'api_gateway',
  'service',
  'worker',
  'cache',
  'queue',
  'database',
  'replica',
  'object_store',
  'search',
]);

export type NodeKind = z.infer<typeof NodeKindSchema>;

export const ProtocolSchema = z.enum(['HTTPS', 'gRPC', 'TCP', 'AMQP', 'SQL', 'S3']);
export type Protocol = z.infer<typeof ProtocolSchema>;

export const TopologyNodeSchema = z.object({
  id: z.string().min(1).max(64),
  kind: NodeKindSchema,
  label: z.string().min(1).max(80),
  subtitle: z.string().max(100).optional(),
  x: z.number().finite(),
  y: z.number().finite(),
  replicas: z.number().int().min(1).max(500),
  maxRpsPerReplica: z.number().min(1).max(10_000_000),
  latencyMs: z.number().min(0).max(60_000),
  availability: z.number().min(0.5).max(0.999999),
  multiAz: z.boolean(),
  notes: z.string().max(1000).optional(),
});

export type TopologyNode = z.infer<typeof TopologyNodeSchema>;

export const TopologyEdgeSchema = z.object({
  id: z.string().min(1).max(64),
  sourceId: z.string().min(1).max(64),
  targetId: z.string().min(1).max(64),
  label: z.string().max(60).optional(),
  protocol: ProtocolSchema,
  trafficShare: z.number().min(0.01).max(1),
  sync: z.boolean(),
});

export type TopologyEdge = z.infer<typeof TopologyEdgeSchema>;

export const CapacityInputsSchema = z.object({
  dau: z.number().min(0).max(10_000_000_000),
  requestsPerUserPerDay: z.number().min(0).max(100_000),
  readPercent: z.number().min(0).max(100),
  peakMultiplier: z.number().min(1).max(100),
  avgRequestKb: z.number().min(0.1).max(100_000),
  avgResponseKb: z.number().min(0.1).max(500_000),
  writeRecordKb: z.number().min(0.05).max(500_000),
  retentionYears: z.number().min(0.25).max(30),
  replicationFactor: z.number().int().min(1).max(10),
  cacheHitPercent: z.number().min(0).max(99.9),
  workingSetPercent: z.number().min(1).max(100),
  compressionRatio: z.number().min(0.1).max(1),
});

export type CapacityInputs = z.infer<typeof CapacityInputsSchema>;

export const TradeoffCriterionSchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().min(1).max(60),
  weight: z.number().int().min(1).max(5),
});

export type TradeoffCriterion = z.infer<typeof TradeoffCriterionSchema>;

export const TradeoffOptionSchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().min(1).max(80),
  summary: z.string().max(240),
  scores: z.record(z.string(), z.number().int().min(1).max(5)),
});

export type TradeoffOption = z.infer<typeof TradeoffOptionSchema>;

export const DecisionStatusSchema = z.enum(['proposed', 'accepted', 'superseded']);
export type DecisionStatus = z.infer<typeof DecisionStatusSchema>;

export const TradeoffDecisionSchema = z.object({
  id: z.string().min(1).max(64),
  title: z.string().min(1).max(120),
  status: DecisionStatusSchema,
  context: z.string().max(1200),
  decision: z.string().max(1200),
  consequences: z.string().max(1200),
  criteria: z.array(TradeoffCriterionSchema).max(12),
  options: z.array(TradeoffOptionSchema).max(8),
  updatedAt: z.string(),
});

export type TradeoffDecision = z.infer<typeof TradeoffDecisionSchema>;

export const BlueprintSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().min(1).max(100),
  summary: z.string().max(400),
  domain: z.string().min(1).max(60),
  targetSla: z.number().min(90).max(99.999),
  targetP95Ms: z.number().min(1).max(30_000),
  nodes: z.array(TopologyNodeSchema).max(80),
  edges: z.array(TopologyEdgeSchema).max(160),
  capacity: CapacityInputsSchema,
  decisions: z.array(TradeoffDecisionSchema).max(40),
  updatedAt: z.string(),
});

export type Blueprint = z.infer<typeof BlueprintSchema>;

export const WorkspaceExportSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string(),
  blueprint: BlueprintSchema,
});

export type WorkspaceExport = z.infer<typeof WorkspaceExportSchema>;
