import { BlueprintSchema, type Blueprint } from '../schema';
import { generateMarkdownSpec } from '../spec-export';
import { analyzeTopology, computeCapacity } from '../engine';

const MAX_IMPORT_BYTES = 2_000_000;
const UNSAFE = /<\s*script|javascript:|onerror\s*=|onload\s*=/i;

export function exportBlueprintJson(blueprint: Blueprint): string {
  return JSON.stringify(
    {
      version: 2,
      exportedAt: new Date().toISOString(),
      blueprint,
    },
    null,
    2,
  );
}

export function exportMermaid(blueprint: Blueprint): string {
  const lines = ['flowchart LR'];
  for (const node of blueprint.nodes) {
    const safe = node.label.replace(/["[\]]/g, '');
    lines.push(`  ${sanitizeId(node.id)}["${safe}"]`);
  }
  for (const edge of blueprint.edges) {
    const label = (edge.label || edge.protocol).replace(/["|]/g, '');
    lines.push(`  ${sanitizeId(edge.sourceId)} -->|${label}| ${sanitizeId(edge.targetId)}`);
  }
  return lines.join('\n');
}

export function exportSvg(blueprint: Blueprint): string {
  const width = 1200;
  const height = 720;
  const nodes = blueprint.nodes
    .map((node) => {
      const x = Math.max(20, Math.min(width - 180, node.x));
      const y = Math.max(20, Math.min(height - 70, node.y));
      return `<g><rect x="${x}" y="${y}" width="160" height="52" rx="8" fill="#111827" stroke="#64748b"/><text x="${x + 12}" y="${y + 30}" fill="#f8fafc" font-size="12">${escapeXml(node.label)}</text></g>`;
    })
    .join('');
  const nodeMap = new Map(blueprint.nodes.map((node) => [node.id, node]));
  const edges = blueprint.edges
    .map((edge) => {
      const source = nodeMap.get(edge.sourceId);
      const target = nodeMap.get(edge.targetId);
      if (!source || !target) return '';
      return `<line x1="${source.x + 160}" y1="${source.y + 26}" x2="${target.x}" y2="${target.y + 26}" stroke="#94a3b8" marker-end="url(#arrow)"/>`;
    })
    .join('');
  return `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#94a3b8"/></marker></defs>${edges}${nodes}</svg>`;
}

export function exportMarkdown(blueprint: Blueprint): string {
  const capacity = computeCapacity(blueprint.capacity, blueprint.targetSla, blueprint.nodes);
  const analysis = analyzeTopology(blueprint, capacity);
  return generateMarkdownSpec(blueprint, capacity, analysis);
}

export function importBlueprintJson(raw: string): { ok: true; blueprint: Blueprint } | { ok: false; error: string } {
  if (raw.length > MAX_IMPORT_BYTES) {
    return { ok: false, error: 'Import is larger than 2 MB.' };
  }
  if (UNSAFE.test(raw)) {
    return { ok: false, error: 'Import contains unsafe markup and was rejected.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'Import is not valid JSON.' };
  }
  const candidate =
    parsed && typeof parsed === 'object' && 'blueprint' in parsed
      ? (parsed as { blueprint: unknown }).blueprint
      : parsed;
  const result = BlueprintSchema.safeParse(candidate);
  if (!result.success) {
    const issue = result.error.issues[0];
    return {
      ok: false,
      error: issue
        ? `Invalid architecture at "${issue.path.join('.') || 'root'}": ${issue.message}.`
        : 'Architecture does not match the blueprint schema.',
    };
  }
  return { ok: true, blueprint: result.data };
}

export const EXPORT_LIMITS = [
  'JSON preserves the blueprint structure and can be imported after schema validation.',
  'Mermaid and SVG preserve labels and direction. They do not preserve simulation settings as executable state.',
  'PNG export is not generated in this step. Use SVG if a static image is needed.',
  'Markdown documents the design. It is not a round-trip format.',
];

function sanitizeId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_]/g, '_');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
