#!/usr/bin/env node
/**
 * 技域 (JIYU) Registry Compiler & CI Contract Gatekeeper
 * Zero external dependencies (Node.js >= 18).
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DOMAINS_DIR = path.join(ROOT, 'domains');
const REGISTRIES_DIR = path.join(ROOT, 'registries');
const ITEMS_DIR = path.join(REGISTRIES_DIR, 'items');
const CONFIG_PATH = path.join(ROOT, 'workbench.config.json');
const VALIDATE_ONLY = process.argv.includes('--validate-only');
const ALLOWED_KINDS = new Set(['text-template', 'prompt-composer', 'media-preview']);

function walkMarkdown(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results = results.concat(walkMarkdown(full));
    else if (entry.isFile() && entry.name.endsWith('.md')) results.push(full);
  }
  return results.sort();
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error('Missing YAML frontmatter block (--- ... ---)');
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const sepIdx = trimmed.indexOf(':');
    if (sepIdx === -1) continue;
    meta[trimmed.slice(0, sepIdx).trim()] = trimmed.slice(sepIdx + 1).trim();
  }
  return { meta, body: match[2].trim() };
}

function parseVariables(rawVars) {
  if (!rawVars) return [];
  return rawVars.split(';').map((s) => s.trim()).filter(Boolean).map((entry) => {
    const [key, label, type = 'text', defaultOrOptions = ''] = entry.split('|').map((x) => x.trim());
    if (type === 'select') {
      const options = defaultOrOptions.split(',').map((o) => o.trim()).filter(Boolean);
      return { key, label, type, defaultValue: options[0] || '', options };
    }
    return { key, label, type, defaultValue: defaultOrOptions };
  });
}

function main() {
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
  const files = walkMarkdown(DOMAINS_DIR);
  const errors = [];
  const seenIds = new Set();
  const indexItems = [];
  const detailMap = {};

  for (const filePath of files) {
    const relPath = path.relative(ROOT, filePath).replace(/\\/g, '/');
    try {
      const raw = fs.readFileSync(filePath, 'utf-8');
      const { meta, body } = parseFrontmatter(raw);
      const required = ['id', 'title', 'summary', 'kind', 'domain', 'category', 'difficulty', 'updatedAt'];
      for (const req of required) {
        if (!meta[req]) errors.push(`[${relPath}] Missing required field: ${req}`);
      }
      if (meta.id && seenIds.has(meta.id)) errors.push(`[${relPath}] Duplicate asset id: ${meta.id}`);
      seenIds.add(meta.id);
      if (meta.kind && !ALLOWED_KINDS.has(meta.kind)) errors.push(`[${relPath}] Invalid kind "${meta.kind}"`);
      if (meta.summary && meta.summary.length > 90) errors.push(`[${relPath}] Summary exceeds 90 chars (${meta.summary.length})`);

      const tags = (meta.tags || '').split(',').map((t) => t.trim()).filter(Boolean);
      const related = (meta.related || '').split(',').map((r) => r.trim()).filter(Boolean);
      const variables = parseVariables(meta.variables);
      const plainChars = body.replace(/\{\{.*?\}\}/g, '').replace(/\s+/g, '').length;
      const metrics = meta.kind === 'text-template'
        ? { chars: plainChars, estSeconds: Math.max(5, Math.round(plainChars / 4.5)) }
        : { tokens: meta.tokens ? Number(meta.tokens) : Math.round(body.length / 3.5), vars: variables.length };

      const cover = meta.coverThumb ? {
        thumbUrl: meta.coverThumb,
        fullUrl: meta.coverFull || meta.coverThumb,
        aspectRatio: '16:10',
        alt: meta.coverAlt || meta.title,
      } : undefined;

      const gallery = [];
      if (cover) {
        gallery.push({ label: '基准样张', fullUrl: cover.fullUrl, thumbUrl: cover.thumbUrl });
        if (meta.variant2Url) {
          gallery.push({ label: meta.variant2Label || '变体样张', fullUrl: meta.variant2Url, thumbUrl: meta.variant2Url });
        }
      }

      const indexItem = {
        id: meta.id, title: meta.title, summary: meta.summary, kind: meta.kind,
        facets: { domain: meta.domain, category: meta.category, difficulty: meta.difficulty },
        tags, related, updatedAt: meta.updatedAt, metrics, ...(cover ? { cover } : {}),
      };
      const detailItem = { ...indexItem, body, variables, ...(gallery.length ? { gallery } : {}), sourcePath: relPath };
      indexItems.push(indexItem);
      detailMap[meta.id] = detailItem;
    } catch (err) {
      errors.push(`[${relPath}] ${err.message}`);
    }
  }

  // Verify related links exist
  for (const item of indexItems) {
    for (const relId of item.related || []) {
      if (!seenIds.has(relId)) {
        errors.push(`[${item.id}] Broken related link: "${relId}" does not exist`);
      }
    }
  }

  if (errors.length > 0) {
    console.error('\n[JIYU Gatekeeper] Validation FAILED:\n');
    for (const e of errors) console.error('  - ' + e);
    process.exit(1);
  }

  console.log(`[JIYU Gatekeeper] Validated ${indexItems.length} assets with 0 errors.`);
  if (VALIDATE_ONLY) return;

  fs.mkdirSync(ITEMS_DIR, { recursive: true });
  const indexPayload = { generatedAt: new Date().toISOString(), total: indexItems.length, items: indexItems };
  fs.writeFileSync(path.join(REGISTRIES_DIR, 'index.json'), JSON.stringify(indexPayload, null, 2) + '\n', 'utf-8');
  for (const [id, detail] of Object.entries(detailMap)) {
    fs.writeFileSync(path.join(ITEMS_DIR, `${id}.json`), JSON.stringify(detail, null, 2) + '\n', 'utf-8');
  }
  const bundleJs = `window.__JIYU_BOOTSTRAP__ = ${JSON.stringify({ config, index: indexPayload, items: detailMap }, null, 2)};\n`;
  fs.writeFileSync(path.join(REGISTRIES_DIR, 'bundle.js'), bundleJs, 'utf-8');
  console.log(`[JIYU Compiler] Emitted registries/index.json, ${Object.keys(detailMap).length} items, and registries/bundle.js.`);
}

main();
