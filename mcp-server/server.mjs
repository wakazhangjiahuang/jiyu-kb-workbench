#!/usr/bin/env node
/**
 * 技域 (JIYU) Zero-Dependency Local MCP Server (JSON-RPC 2.0 over stdio)
 * Compatible with Claude Desktop, Cursor, Gemini CLI, OpenClaw, and MCP Inspector.
 */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const INDEX_PATH = path.join(ROOT, 'registries', 'index.json');
const ITEMS_DIR = path.join(ROOT, 'registries', 'items');

function readIndex() {
  return JSON.parse(fs.readFileSync(INDEX_PATH, 'utf-8'));
}
function readItem(id) {
  const p = path.join(ITEMS_DIR, `${id}.json`);
  if (!fs.existsSync(p)) throw new Error(`Asset not found: ${id}`);
  return JSON.parse(fs.readFileSync(p, 'utf-8'));
}

const TOOLS = [
  {
    name: 'list_assets',
    description: 'List all knowledge assets in 技域 (JIYU) repository, optionally filtered by domain.',
    inputSchema: { type: 'object', properties: { domain: { type: 'string' } } }
  },
  {
    name: 'search_assets',
    description: 'Search assets by keyword across id, title, summary, and tags.',
    inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] }
  },
  {
    name: 'get_asset',
    description: 'Retrieve full asset payload including template body, variables, and gallery URLs.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] }
  },
  {
    name: 'render_asset',
    description: 'Substitute variables into an asset template and return final copy-ready output.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string' }, variables: { type: 'object' } },
      required: ['id']
    }
  },
  {
    name: 'get_related_graph',
    description: 'Return linked/related assets for a given asset ID.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] }
  }
];

function handleRequest(req) {
  const { id, method, params = {} } = req;
  try {
    if (method === 'initialize') {
      return {
        jsonrpc: '2.0', id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {}, resources: {} },
          serverInfo: { name: 'jiyu-kb-mcp', version: '2.0.0' }
        }
      };
    }
    if (method === 'tools/list') {
      return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
    }
    if (method === 'resources/list') {
      return {
        jsonrpc: '2.0', id,
        result: { resources: [{ uri: 'jiyu://registry/index', name: 'JIYU Registry Index', mimeType: 'application/json' }] }
      };
    }
    if (method === 'resources/read') {
      const idx = readIndex();
      return {
        jsonrpc: '2.0', id,
        result: { contents: [{ uri: params.uri, mimeType: 'application/json', text: JSON.stringify(idx) }] }
      };
    }
    if (method === 'tools/call') {
      const { name, arguments: args = {} } = params;
      const idx = readIndex();
      let payload;
      if (name === 'list_assets') {
        const items = args.domain ? idx.items.filter(i => i.facets.domain === args.domain) : idx.items;
        payload = { total: items.length, items };
      } else if (name === 'search_assets') {
        const q = String(args.query || '').toLowerCase();
        const items = idx.items.filter(i => `${i.id} ${i.title} ${i.summary} ${(i.tags||[]).join(' ')}`.toLowerCase().includes(q));
        payload = { query: args.query, total: items.length, items };
      } else if (name === 'get_asset') {
        payload = readItem(args.id);
      } else if (name === 'render_asset') {
        const d = readItem(args.id);
        let text = d.body;
        for (const v of (d.variables || [])) {
          text = text.replaceAll(`{{${v.key}}}`, (args.variables && args.variables[v.key]) ?? v.defaultValue);
        }
        payload = { id: d.id, title: d.title, rendered: text };
      } else if (name === 'get_related_graph') {
        const d = readItem(args.id);
        payload = { source: d.id, related: (d.related || []).map(rid => idx.items.find(x => x.id === rid)).filter(Boolean) };
      } else {
        throw new Error(`Unknown tool: ${name}`);
      }
      return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] } };
    }
    return { jsonrpc: '2.0', id, result: {} };
  } catch (err) {
    return { jsonrpc: '2.0', id, error: { code: -32603, message: err.message } };
  }
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on('line', (line) => {
  if (!line.trim()) return;
  try {
    const req = JSON.parse(line);
    if (req.id !== undefined) {
      process.stdout.write(JSON.stringify(handleRequest(req)) + '\n');
    }
  } catch (err) {
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: err.message } }) + '\n');
  }
});
