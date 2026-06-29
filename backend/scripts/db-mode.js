#!/usr/bin/env node
'use strict';

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const MODES = {
  sqlite: {
    url: 'file:./dev.db',
    schema: 'prisma/schema.sqlite.prisma',
  },
  mysql: {
    schema: 'prisma/schema.prisma',
  },
};

const ENV_FILE = path.resolve(__dirname, '../.env');
const MODE_FILE = path.resolve(__dirname, '../.db-mode');

function readEnv() {
  if (!fs.existsSync(ENV_FILE)) return {};
  return Object.fromEntries(
    fs.readFileSync(ENV_FILE, 'utf8')
      .split('\n')
      .filter(l => l.includes('='))
      .map(l => {
        const idx = l.indexOf('=');
        return [l.slice(0, idx).trim(), l.slice(idx + 1).trim().replace(/^"|"$/g, '')];
      })
  );
}

function writeEnv(vars) {
  const content = Object.entries(vars)
    .map(([k, v]) => `${k}="${v}"`)
    .join('\n') + '\n';
  fs.writeFileSync(ENV_FILE, content, 'utf8');
}

function currentMode() {
  if (fs.existsSync(MODE_FILE)) return fs.readFileSync(MODE_FILE, 'utf8').trim();
  return null;
}

function run(cmd) {
  execSync(cmd, { stdio: 'inherit', cwd: path.resolve(__dirname, '..') });
}

const mode = process.argv[2];

if (!mode || !MODES[mode]) {
  const active = currentMode() || 'unknown';
  console.log(`Usage: node scripts/db-mode.js <sqlite|mysql>`);
  console.log(`Active mode: ${active}`);
  process.exit(0);
}

const config = MODES[mode];
const env = readEnv();

if (mode === 'mysql' && !env.DATABASE_URL?.startsWith('mysql://')) {
  console.error('ERROR: Para usar MySQL configura DATABASE_URL con una URL mysql:// en el .env');
  console.error('  Ejemplo: DATABASE_URL="mysql://user:pass@localhost:3306/tfg_db"');
  process.exit(1);
}

if (mode === 'sqlite') {
  env.DATABASE_URL = config.url;
  writeEnv(env);
  console.log(`✔ DATABASE_URL → ${config.url}`);
}

console.log(`Generando Prisma Client desde ${config.schema}...`);
run(`npx prisma generate --schema=${config.schema}`);

fs.writeFileSync(MODE_FILE, mode, 'utf8');
console.log(`\n✔ Modo activo: ${mode.toUpperCase()}`);
