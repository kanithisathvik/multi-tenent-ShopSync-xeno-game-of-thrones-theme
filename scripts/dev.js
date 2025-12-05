// Simple dev runner to start backend and frontend concurrently without extra deps
const { spawn } = require('child_process');

function run(name, cmd, args, cwd) {
  const p = spawn(cmd, args, { cwd, shell: true, env: process.env });
  p.stdout.on('data', d => process.stdout.write(`[${name}] ${d}`));
  p.stderr.on('data', d => process.stderr.write(`[${name}] ${d}`));
  p.on('close', code => console.log(`[${name}] exited with code ${code}`));
  return p;
}

// Ensure defaults helpful for local dev
process.env.USE_SQLITE = process.env.USE_SQLITE || '1';
process.env.FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

const root = process.cwd();
run('backend', 'npm', ['run', 'start:sqlite'], `${root}/backend`);
run('frontend', 'npm', ['run', 'dev'], `${root}/frontend`);
