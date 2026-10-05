#!/usr/bin/env node

import { readFileSync } from 'node:fs';

function readJson(path) {
    return JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
}

const manifest = readJson('../.codex-plugin/plugin.json');
const mcp = readJson('../.mcp.json');
const pkg = readJson('../package.json');
const problems = [];

if (manifest.mcpServers !== './.mcp.json') {
    problems.push('.codex-plugin/plugin.json debe apuntar a ./.mcp.json');
}

if (!manifest.interface?.displayName || !manifest.interface?.shortDescription) {
    problems.push('el manifiesto de Codex necesita displayName y shortDescription');
}

const server = mcp.mcpServers?.bg;
if (!server || server.command !== 'npx' || JSON.stringify(server.args) !== JSON.stringify(['-y', 'bg-mcp'])) {
    problems.push('.mcp.json debe arrancar bg con npx -y bg-mcp');
}

for (const required of ['.codex-plugin', '.mcp.json']) {
    if (!pkg.files?.includes(required)) {
        problems.push(`package.json debe publicar ${required}`);
    }
}

if (problems.length > 0) {
    console.error(`Configuracion de plugin invalida:\n  - ${problems.join('\n  - ')}`);
    process.exit(1);
}

console.log('Configuracion de plugin Codex coherente.');
