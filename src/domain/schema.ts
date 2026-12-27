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

export const ProtocolSchema = z.enum([
  'HTTP',
  'HTTPS',
  'gRPC',
  'SQL',
  'TCP',
  'AMQP',
  'STREAM',
  'WebSocket',
  'S3',
]);
export type Protocol = z.infer<typeof ProtocolSchema>;

export const ComponentTypeSchema = z.enum([
  'web_client',
  'mobile_client',
  'dns',
  'cdn',
  'load_balancer',
  'api_gateway',
  'reverse_proxy',
  'waf',
  'monolith',
  'backend_service',
  'microservice',
  'worker',
  'scheduler',
  'auth_service',
  'relational_db',
  'document_db',
  'key_value',
  'cache',
  'search',
  'object_store',
  'read_replica',
  'message_queue',
  'event_stream',
  'websocket_gateway',
  'monitor',
]);
export type ComponentType = z.infer<typeof ComponentTypeSchema>;

export const NodeConfigSchema = z.record(
  z.string().max(40),
  z.union([z.string().max(80), z.number().finite(), z.boolean()]),
);
export type NodeConfig = z.infer<typeof NodeConfigSchema>;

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
  componentType: ComponentTypeSchema.optional(),
  groupId: z.string().min(1).max(64).optional(),
  config: NodeConfigSchema.optional(),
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
  timeoutMs: z.number().min(0).max(120_000).optional(),
  retries: z.number().int().min(0).max(8).optional(),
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
  problem: z.string().max(1200).optional(),
  requirements: z.string().max(1200).optional(),
  constraints: z.string().max(1200).optional(),
  consideredOptions: z.string().max(1200).optional(),
  risks: z.string().max(1200).optional(),
  reversalConditions: z.string().max(1200).optional(),
  blueprintVersionId: z.string().max(64).optional(),
});

export type TradeoffDecision = z.infer<typeof TradeoffDecisionSchema>;

export const BlueprintGroupSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().min(1).max(80),
});
export type BlueprintGroup = z.infer<typeof BlueprintGroupSchema>;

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
  tags: z.array(z.string().min(1).max(40)).max(12).optional(),
  draft: z.boolean().optional(),
  groups: z.array(BlueprintGroupSchema).max(20).optional(),
  studioProjectId: z.string().min(1).max(80).optional(),
  caseStudyId: z.string().min(1).max(80).optional(),
});

export type Blueprint = z.infer<typeof BlueprintSchema>;

export const WorkspaceExportSchema = z.object({
  version: z.union([z.literal(1), z.literal(2)]),
  exportedAt: z.string(),
  blueprint: BlueprintSchema,
});

export type WorkspaceExport = z.infer<typeof WorkspaceExportSchema>;
