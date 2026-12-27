import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { NODE_CATALOG } from '@/domain/catalog';
import { analyzeTopology, computeCapacity, type CapacityResult, type TopologyAnalysis } from '@/domain/engine';
import { createBlankBlueprint, PRESET_BLUEPRINTS } from '@/domain/presets';
import {
  BlueprintSchema,
  type Blueprint,
  type CapacityInputs,
  type ComponentType,
  type NodeKind,
  type TopologyEdge,
  type TopologyNode,
  type TradeoffDecision,
} from '@/domain/schema';
import { COMPONENT_LIBRARY_BY_TYPE, defaultComponentType } from '@/domain/workbench/component-library';
import { defaultConfigFor } from '@/domain/workbench/config';
import { defaultProtocolFor, validateConnection } from '@/domain/workbench/connections';
import { WORST_CASE_BLUEPRINT } from '@/domain/worst-case';

export type WorkbenchView = 'topology' | 'capacity' | 'tradeoffs' | 'spec' | 'simulate';
export type DataMode = 'demo' | 'worst' | 'empty';

const STORAGE_KEY = 'dfs-workbench-v1';

const VersionSnapshotSchema = z.object({
  id: z.string(),
  savedAt: z.string(),
  label: z.string(),
  blueprint: BlueprintSchema,
});

export type VersionSnapshot = z.infer<typeof VersionSnapshotSchema>;

const PersistedStateSchema = z.object({
  blueprints: z.array(BlueprintSchema).min(1),
  activeId: z.string(),
  history: z.record(z.string(), z.array(VersionSnapshotSchema).max(20)).optional(),
});

interface WorkbenchState {
  blueprints: Blueprint[];
  activeId: string;
  activeView: WorkbenchView;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  dataMode: DataMode;
  history: Record<string, VersionSnapshot[]>;
}

type Action =
  | { type: 'SET_VIEW'; view: WorkbenchView }
  | { type: 'SELECT_BLUEPRINT'; id: string }
  | { type: 'CREATE_BLUEPRINT'; blueprint: Blueprint }
  | { type: 'UPDATE_BLUEPRINT_META'; patch: Partial<Pick<Blueprint, 'name' | 'summary' | 'domain' | 'targetSla' | 'targetP95Ms' | 'tags' | 'draft' | 'groups' | 'studioProjectId' | 'caseStudyId'>> }
  | { type: 'DELETE_BLUEPRINT'; id: string }
  | { type: 'RESTORE_BLUEPRINT'; blueprint: Blueprint }
  | { type: 'SELECT_NODE'; id: string | null }
  | { type: 'SELECT_EDGE'; id: string | null }
  | { type: 'ADD_NODE'; node: TopologyNode }
  | { type: 'UPDATE_NODE'; id: string; patch: Partial<TopologyNode> }
  | { type: 'MOVE_NODE'; id: string; x: number; y: number }
  | { type: 'DELETE_NODE'; id: string }
  | { type: 'ADD_EDGE'; edge: TopologyEdge }
  | { type: 'UPDATE_EDGE'; id: string; patch: Partial<TopologyEdge> }
  | { type: 'DELETE_EDGE'; id: string }
  | { type: 'UPDATE_CAPACITY'; patch: Partial<CapacityInputs> }
  | { type: 'ADD_DECISION'; decision: TradeoffDecision }
  | { type: 'UPDATE_DECISION'; id: string; patch: Partial<TradeoffDecision> }
  | { type: 'DELETE_DECISION'; id: string }
  | { type: 'RESTORE_DECISION'; decision: TradeoffDecision }
  | { type: 'REPLACE_ACTIVE_BLUEPRINT'; blueprint: Blueprint }
  | { type: 'RESET_ALL' }
  | { type: 'SET_DATA_MODE'; mode: DataMode }
  | { type: 'SAVE_VERSION'; snapshot: VersionSnapshot }
  | { type: 'RESTORE_VERSION'; blueprint: Blueprint };

function readInitialDataMode(): DataMode {
  if (typeof window === 'undefined') return 'demo';
  const param = new URLSearchParams(window.location.search).get('data');
  if (param === 'worst' || param === 'empty') return param;
  return 'demo';
}

function loadInitialState(): WorkbenchState {
  const dataMode = readInitialDataMode();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = PersistedStateSchema.safeParse(JSON.parse(raw));
      if (parsed.success) {
        const activeExists = parsed.data.blueprints.some((b) => b.id === parsed.data.activeId);
        return {
          blueprints: parsed.data.blueprints,
          activeId: activeExists ? parsed.data.activeId : parsed.data.blueprints[0].id,
          activeView: 'topology',
          selectedNodeId: null,
          selectedEdgeId: null,
          dataMode,
          history: parsed.data.history ?? {},
        };
      }
    }
  } catch {
    // Fallback to curated presets
  }
  return {
    blueprints: PRESET_BLUEPRINTS,
    activeId: PRESET_BLUEPRINTS[0].id,
    activeView: 'topology',
    selectedNodeId: null,
    selectedEdgeId: null,
    dataMode,
    history: {},
  };
}

function updateActive(
  state: WorkbenchState,
  updater: (blueprint: Blueprint) => Blueprint,
): WorkbenchState {
  return {
    ...state,
    blueprints: state.blueprints.map((bp) =>
      bp.id === state.activeId
        ? { ...updater(bp), updatedAt: new Date().toISOString() }
        : bp,
    ),
  };
}

function reducer(state: WorkbenchState, action: Action): WorkbenchState {
  switch (action.type) {
    case 'SET_VIEW':
      return { ...state, activeView: action.view };
    case 'SELECT_BLUEPRINT':
      return {
        ...state,
        activeId: action.id,
        selectedNodeId: null,
        selectedEdgeId: null,
        dataMode: 'demo',
      };
    case 'CREATE_BLUEPRINT':
      return {
        ...state,
        blueprints: [action.blueprint, ...state.blueprints],
        activeId: action.blueprint.id,
        selectedNodeId: null,
        selectedEdgeId: null,
        dataMode: 'demo',
      };
    case 'UPDATE_BLUEPRINT_META':
      return updateActive(state, (bp) => ({ ...bp, ...action.patch }));
    case 'DELETE_BLUEPRINT': {
      if (state.blueprints.length <= 1) return state;
      const remaining = state.blueprints.filter((b) => b.id !== action.id);
      const nextActive = state.activeId === action.id ? remaining[0].id : state.activeId;
      return {
        ...state,
        blueprints: remaining,
        activeId: nextActive,
        selectedNodeId: null,
        selectedEdgeId: null,
      };
    }
    case 'RESTORE_BLUEPRINT': {
      const exists = state.blueprints.some((b) => b.id === action.blueprint.id);
      if (exists) return state;
      return {
        ...state,
        blueprints: [action.blueprint, ...state.blueprints],
        activeId: action.blueprint.id,
      };
    }
    case 'SELECT_NODE':
      return { ...state, selectedNodeId: action.id, selectedEdgeId: action.id ? null : state.selectedEdgeId };
    case 'SELECT_EDGE':
      return { ...state, selectedEdgeId: action.id, selectedNodeId: action.id ? null : state.selectedNodeId };
    case 'ADD_NODE':
      return {
        ...updateActive(state, (bp) => ({ ...bp, nodes: [...bp.nodes, action.node] })),
        selectedNodeId: action.node.id,
        selectedEdgeId: null,
      };
    case 'UPDATE_NODE':
      return updateActive(state, (bp) => ({
        ...bp,
        nodes: bp.nodes.map((n) => (n.id === action.id ? { ...n, ...action.patch } : n)),
      }));
    case 'MOVE_NODE':
      return updateActive(state, (bp) => ({
        ...bp,
        nodes: bp.nodes.map((n) => (n.id === action.id ? { ...n, x: action.x, y: action.y } : n)),
      }));
    case 'DELETE_NODE':
      return {
        ...updateActive(state, (bp) => ({
          ...bp,
          nodes: bp.nodes.filter((n) => n.id !== action.id),
          edges: bp.edges.filter((e) => e.sourceId !== action.id && e.targetId !== action.id),
        })),
        selectedNodeId: state.selectedNodeId === action.id ? null : state.selectedNodeId,
      };
    case 'ADD_EDGE': {
      const active = state.blueprints.find((b) => b.id === state.activeId);
      if (!active) return state;
      const dup = active.edges.some(
        (e) => e.sourceId === action.edge.sourceId && e.targetId === action.edge.targetId,
      );
      if (dup || action.edge.sourceId === action.edge.targetId) return state;
      return {
        ...updateActive(state, (bp) => ({ ...bp, edges: [...bp.edges, action.edge] })),
        selectedEdgeId: action.edge.id,
        selectedNodeId: null,
      };
    }
    case 'UPDATE_EDGE':
      return updateActive(state, (bp) => ({
        ...bp,
        edges: bp.edges.map((e) => (e.id === action.id ? { ...e, ...action.patch } : e)),
      }));
    case 'DELETE_EDGE':
      return {
        ...updateActive(state, (bp) => ({
          ...bp,
          edges: bp.edges.filter((e) => e.id !== action.id),
        })),
        selectedEdgeId: state.selectedEdgeId === action.id ? null : state.selectedEdgeId,
      };
    case 'UPDATE_CAPACITY':
      return updateActive(state, (bp) => ({
        ...bp,
        capacity: { ...bp.capacity, ...action.patch },
      }));
    case 'ADD_DECISION':
      return updateActive(state, (bp) => ({
        ...bp,
        decisions: [action.decision, ...bp.decisions],
      }));
    case 'UPDATE_DECISION':
      return updateActive(state, (bp) => ({
        ...bp,
        decisions: bp.decisions.map((d) =>
          d.id === action.id
            ? { ...d, ...action.patch, updatedAt: new Date().toISOString() }
            : d,
        ),
      }));
    case 'DELETE_DECISION':
      return updateActive(state, (bp) => ({
        ...bp,
        decisions: bp.decisions.filter((d) => d.id !== action.id),
      }));
    case 'RESTORE_DECISION':
      return updateActive(state, (bp) => ({
        ...bp,
        decisions: [action.decision, ...bp.decisions],
      }));
    case 'REPLACE_ACTIVE_BLUEPRINT':
      return updateActive(state, () => action.blueprint);
    case 'SAVE_VERSION': {
      const current = state.history[state.activeId] ?? [];
      return {
        ...state,
        history: {
          ...state.history,
          [state.activeId]: [action.snapshot, ...current].slice(0, 20),
        },
      };
    }
    case 'RESTORE_VERSION':
      return updateActive(state, () => action.blueprint);
    case 'RESET_ALL':
      return {
        ...state,
        blueprints: PRESET_BLUEPRINTS,
        activeId: PRESET_BLUEPRINTS[0].id,
        selectedNodeId: null,
        selectedEdgeId: null,
        dataMode: 'demo',
        history: {},
      };
    case 'SET_DATA_MODE':
      return {
        ...state,
        dataMode: action.mode,
        selectedNodeId: null,
        selectedEdgeId: null,
      };
    default:
      return state;
  }
}

const EMPTY_BLUEPRINT: Blueprint = {
  id: 'empty-preview',
  name: 'Empty Architecture',
  summary: '',
  domain: 'General',
  targetSla: 99.9,
  targetP95Ms: 200,
  updatedAt: new Date().toISOString(),
  capacity: {
    dau: 0,
    requestsPerUserPerDay: 0,
    readPercent: 80,
    peakMultiplier: 1,
    avgRequestKb: 1,
    avgResponseKb: 1,
    writeRecordKb: 1,
    retentionYears: 1,
    replicationFactor: 1,
    cacheHitPercent: 0,
    workingSetPercent: 10,
    compressionRatio: 1,
  },
  nodes: [],
  edges: [],
  decisions: [],
};

interface WorkbenchContextValue {
  blueprints: Blueprint[];
  activeBlueprint: Blueprint;
  activeView: WorkbenchView;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  dataMode: DataMode;
  capacity: CapacityResult;
  analysis: TopologyAnalysis;
  setView: (view: WorkbenchView) => void;
  selectBlueprint: (id: string) => void;
  createBlueprint: (name: string, domain: string, summary: string) => void;
  duplicateActiveBlueprint: () => void;
  deleteBlueprint: (id: string) => void;
  updateBlueprintMeta: (patch: Partial<Pick<Blueprint, 'name' | 'summary' | 'domain' | 'targetSla' | 'targetP95Ms' | 'tags' | 'draft' | 'groups' | 'studioProjectId' | 'caseStudyId'>>) => void;
  importBlueprint: (blueprint: Blueprint) => void;
  selectNode: (id: string | null) => void;
  selectEdge: (id: string | null) => void;
  addNodeFromCatalog: (kind: NodeKind, coords?: { x: number; y: number }, componentType?: ComponentType) => TopologyNode;
  versions: VersionSnapshot[];
  saveVersion: (label?: string) => void;
  restoreVersion: (versionId: string) => void;
  loadBlueprintCopy: (blueprint: Blueprint) => void;
  updateNode: (id: string, patch: Partial<TopologyNode>) => void;
  moveNode: (id: string, x: number, y: number) => void;
  deleteNode: (id: string) => void;
  addEdge: (sourceId: string, targetId: string) => void;
  updateEdge: (id: string, patch: Partial<TopologyEdge>) => void;
  deleteEdge: (id: string) => void;
  updateCapacity: (patch: Partial<CapacityInputs>) => void;
  addDecision: (decision: TradeoffDecision) => void;
  updateDecision: (id: string, patch: Partial<TradeoffDecision>) => void;
  deleteDecision: (id: string) => void;
  replaceActiveBlueprint: (blueprint: Blueprint) => void;
  resetAll: () => void;
  setDataMode: (mode: DataMode) => void;
  focusNodeInTopology: (nodeId: string) => void;
}

const WorkbenchContext = createContext<WorkbenchContextValue | null>(null);

export function WorkbenchProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ blueprints: state.blueprints, activeId: state.activeId, history: state.history }),
      );
    } catch {
      // Ignore quota errors
    }
  }, [state.blueprints, state.activeId, state.history]);

  const activeBlueprint = useMemo(() => {
    if (state.dataMode === 'worst') return WORST_CASE_BLUEPRINT;
    if (state.dataMode === 'empty') return EMPTY_BLUEPRINT;
    return state.blueprints.find((b) => b.id === state.activeId) ?? state.blueprints[0];
  }, [state.activeId, state.blueprints, state.dataMode]);

  const capacity = useMemo(
    () => computeCapacity(activeBlueprint.capacity, activeBlueprint.targetSla, activeBlueprint.nodes),
    [activeBlueprint.capacity, activeBlueprint.targetSla, activeBlueprint.nodes],
  );

  const analysis = useMemo(
    () => analyzeTopology(activeBlueprint, capacity),
    [activeBlueprint, capacity],
  );

  const setView = useCallback((view: WorkbenchView) => dispatch({ type: 'SET_VIEW', view }), []);
  const selectBlueprint = useCallback((id: string) => dispatch({ type: 'SELECT_BLUEPRINT', id }), []);

  const createBlueprint = useCallback((name: string, domain: string, summary: string) => {
    const bp = createBlankBlueprint(name);
    bp.domain = domain.trim() || 'General';
    bp.summary = summary.trim();
    dispatch({ type: 'CREATE_BLUEPRINT', blueprint: bp });
    toast.success(`Created "${bp.name}"`);
  }, []);

  const duplicateActiveBlueprint = useCallback(() => {
    const copy: Blueprint = {
      ...structuredClone(activeBlueprint),
      id: `bp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${activeBlueprint.name} (Copy)`,
      updatedAt: new Date().toISOString(),
    };
    dispatch({ type: 'CREATE_BLUEPRINT', blueprint: copy });
    toast.success(`Duplicated "${activeBlueprint.name}"`);
  }, [activeBlueprint]);

  const deleteBlueprint = useCallback(
    (id: string) => {
      const target = state.blueprints.find((b) => b.id === id);
      if (!target || state.blueprints.length <= 1) {
        toast.error('At least one blueprint must remain in the workspace.');
        return;
      }
      dispatch({ type: 'DELETE_BLUEPRINT', id });
      toast(`Deleted "${target.name}"`, {
        action: {
          label: 'Undo',
          onClick: () => dispatch({ type: 'RESTORE_BLUEPRINT', blueprint: target }),
        },
      });
    },
    [state.blueprints],
  );

  const updateBlueprintMeta = useCallback(
    (patch: Partial<Pick<Blueprint, 'name' | 'summary' | 'domain' | 'targetSla' | 'targetP95Ms' | 'tags' | 'draft' | 'groups' | 'studioProjectId' | 'caseStudyId'>>) => {
      dispatch({ type: 'UPDATE_BLUEPRINT_META', patch });
    },
    [],
  );

  const importBlueprint = useCallback((blueprint: Blueprint) => {
    const imported: Blueprint = {
      ...blueprint,
      id: `bp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      updatedAt: new Date().toISOString(),
    };
    dispatch({ type: 'CREATE_BLUEPRINT', blueprint: imported });
    toast.success(`Imported "${imported.name}"`);
  }, []);

  const selectNode = useCallback((id: string | null) => dispatch({ type: 'SELECT_NODE', id }), []);
  const selectEdge = useCallback((id: string | null) => dispatch({ type: 'SELECT_EDGE', id }), []);

  const addNodeFromCatalog = useCallback(
    (kind: NodeKind, coords?: { x: number; y: number }, componentType?: ComponentType): TopologyNode => {
      const spec = NODE_CATALOG[kind];
      const library = componentType ? COMPONENT_LIBRARY_BY_TYPE[componentType] : undefined;
      const count = activeBlueprint.nodes.length;
      const resolvedType = componentType ?? defaultComponentType(kind);
      const node: TopologyNode = {
        id: `n-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        kind: library?.kind ?? kind,
        label: library?.name ?? spec.name,
        subtitle: library?.category ?? spec.category,
        x: coords?.x ?? 220 + ((count % 4) * 180),
        y: coords?.y ?? 120 + (Math.floor(count / 4) * 130),
        replicas: spec.defaultReplicas,
        maxRpsPerReplica: spec.defaultMaxRpsPerReplica,
        latencyMs: spec.defaultLatencyMs,
        availability: spec.defaultAvailability,
        multiAz: spec.defaultMultiAz,
        componentType: resolvedType,
        config: defaultConfigFor(library?.kind ?? kind, resolvedType),
      };
      dispatch({ type: 'ADD_NODE', node });
      toast.success(`Added ${node.label}`);
      return node;
    },
    [activeBlueprint.nodes.length],
  );

  const updateNode = useCallback(
    (id: string, patch: Partial<TopologyNode>) => dispatch({ type: 'UPDATE_NODE', id, patch }),
    [],
  );

  const moveNode = useCallback(
    (id: string, x: number, y: number) => dispatch({ type: 'MOVE_NODE', id, x, y }),
    [],
  );

  const deleteNode = useCallback(
    (id: string) => {
      const target = activeBlueprint.nodes.find((n) => n.id === id);
      if (!target) return;
      const attachedEdges = activeBlueprint.edges.filter(
        (e) => e.sourceId === id || e.targetId === id,
      );
      dispatch({ type: 'DELETE_NODE', id });
      toast(`Removed "${target.label}"`, {
        action: {
          label: 'Undo',
          onClick: () => {
            dispatch({ type: 'ADD_NODE', node: target });
            attachedEdges.forEach((edge) => dispatch({ type: 'ADD_EDGE', edge }));
          },
        },
      });
    },
    [activeBlueprint.edges, activeBlueprint.nodes],
  );

  const addEdge = useCallback(
    (sourceId: string, targetId: string) => {
      if (sourceId === targetId) return;
      const exists = activeBlueprint.edges.some(
        (e) => e.sourceId === sourceId && e.targetId === targetId,
      );
      if (exists) {
        toast.info('Connection already exists between those components.');
        return;
      }
      const source = activeBlueprint.nodes.find((n) => n.id === sourceId);
      const target = activeBlueprint.nodes.find((n) => n.id === targetId);
      const check = validateConnection(source, target, undefined, activeBlueprint.edges);
      if (!check.ok) {
        toast.error(check.reason ?? 'That connection is not valid.');
        return;
      }
      const protocol = source && target ? defaultProtocolFor(source, target) : check.protocol;
      const edge: TopologyEdge = {
        id: `e-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        sourceId,
        targetId,
        protocol,
        trafficShare: 1,
        sync: check.sync,
        timeoutMs: 2000,
        retries: 0,
      };
      dispatch({ type: 'ADD_EDGE', edge });
      toast.success('Connection added');
    },
    [activeBlueprint.edges, activeBlueprint.nodes],
  );

  const versions = useMemo(
    () => state.history[state.activeId] ?? [],
    [state.history, state.activeId],
  );

  const saveVersion = useCallback(
    (label?: string) => {
      const snapshot: VersionSnapshot = {
        id: `ver-${Date.now().toString(36)}`,
        savedAt: new Date().toISOString(),
        label: label?.trim() || `Version ${new Date().toLocaleString()}`,
        blueprint: structuredClone(activeBlueprint),
      };
      dispatch({ type: 'SAVE_VERSION', snapshot });
      toast.success('Saved a local version of this design');
    },
    [activeBlueprint],
  );

  const restoreVersion = useCallback(
    (versionId: string) => {
      const snapshot = (state.history[state.activeId] ?? []).find((item) => item.id === versionId);
      if (!snapshot) return;
      dispatch({ type: 'RESTORE_VERSION', blueprint: structuredClone(snapshot.blueprint) });
      toast.success(`Restored ${snapshot.label}`);
    },
    [state.activeId, state.history],
  );

  const loadBlueprintCopy = useCallback((blueprint: Blueprint) => {
    const copy: Blueprint = {
      ...structuredClone(blueprint),
      id: `bp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      updatedAt: new Date().toISOString(),
    };
    dispatch({ type: 'CREATE_BLUEPRINT', blueprint: copy });
    toast.success(`Opened "${copy.name}"`);
  }, []);

  const updateEdge = useCallback(
    (id: string, patch: Partial<TopologyEdge>) => dispatch({ type: 'UPDATE_EDGE', id, patch }),
    [],
  );

  const deleteEdge = useCallback((id: string) => {
    dispatch({ type: 'DELETE_EDGE', id });
    toast('Connection removed');
  }, []);

  const updateCapacity = useCallback(
    (patch: Partial<CapacityInputs>) => dispatch({ type: 'UPDATE_CAPACITY', patch }),
    [],
  );

  const addDecision = useCallback((decision: TradeoffDecision) => {
    dispatch({ type: 'ADD_DECISION', decision });
    toast.success(`Added ADR: "${decision.title}"`);
  }, []);

  const updateDecision = useCallback(
    (id: string, patch: Partial<TradeoffDecision>) => dispatch({ type: 'UPDATE_DECISION', id, patch }),
    [],
  );

  const deleteDecision = useCallback(
    (id: string) => {
      const target = activeBlueprint.decisions.find((d) => d.id === id);
      if (!target) return;
      dispatch({ type: 'DELETE_DECISION', id });
      toast(`Deleted ADR "${target.title}"`, {
        action: {
          label: 'Undo',
          onClick: () => dispatch({ type: 'RESTORE_DECISION', decision: target }),
        },
      });
    },
    [activeBlueprint.decisions],
  );

  const replaceActiveBlueprint = useCallback((blueprint: Blueprint) => {
    dispatch({ type: 'REPLACE_ACTIVE_BLUEPRINT', blueprint });
  }, []);

  const resetAll = useCallback(() => {
    dispatch({ type: 'RESET_ALL' });
    toast.success('Workspace reset to default presets');
  }, []);

  const setDataMode = useCallback((mode: DataMode) => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (mode === 'demo') url.searchParams.delete('data');
      else url.searchParams.set('data', mode);
      window.history.replaceState({}, '', url);
    }
    dispatch({ type: 'SET_DATA_MODE', mode });
  }, []);

  const focusNodeInTopology = useCallback((nodeId: string) => {
    dispatch({ type: 'SET_VIEW', view: 'topology' });
    dispatch({ type: 'SELECT_NODE', id: nodeId });
  }, []);

  const value = useMemo<WorkbenchContextValue>(
    () => ({
      blueprints: state.blueprints,
      activeBlueprint,
      activeView: state.activeView,
      selectedNodeId: state.selectedNodeId,
      selectedEdgeId: state.selectedEdgeId,
      dataMode: state.dataMode,
      capacity,
      analysis,
      setView,
      selectBlueprint,
      createBlueprint,
      duplicateActiveBlueprint,
      deleteBlueprint,
      updateBlueprintMeta,
      importBlueprint,
      selectNode,
      selectEdge,
      addNodeFromCatalog,
      versions,
      saveVersion,
      restoreVersion,
      loadBlueprintCopy,
      updateNode,
      moveNode,
      deleteNode,
      addEdge,
      updateEdge,
      deleteEdge,
      updateCapacity,
      addDecision,
      updateDecision,
      deleteDecision,
      replaceActiveBlueprint,
      resetAll,
      setDataMode,
      focusNodeInTopology,
    }),
    [
      state.blueprints,
      state.activeView,
      state.selectedNodeId,
      state.selectedEdgeId,
      state.dataMode,
      activeBlueprint,
      capacity,
      analysis,
      setView,
      selectBlueprint,
      createBlueprint,
      duplicateActiveBlueprint,
      deleteBlueprint,
      updateBlueprintMeta,
      importBlueprint,
      selectNode,
      selectEdge,
      addNodeFromCatalog,
      versions,
      saveVersion,
      restoreVersion,
      loadBlueprintCopy,
      updateNode,
      moveNode,
      deleteNode,
      addEdge,
      updateEdge,
      deleteEdge,
      updateCapacity,
      addDecision,
      updateDecision,
      deleteDecision,
      replaceActiveBlueprint,
      resetAll,
      setDataMode,
      focusNodeInTopology,
    ],
  );

  return <WorkbenchContext.Provider value={value}>{children}</WorkbenchContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWorkbench() {
  const ctx = useContext(WorkbenchContext);
  if (!ctx) throw new Error('useWorkbench must be used inside WorkbenchProvider');
  return ctx;
}
