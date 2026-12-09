// PostToolUse hook: format the edited file with Prettier. Always exits 0 (never blocks an edit).
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

let input = '';
process.stdin.on('data', (c) => (input += c)).on('end', () => {
  const file = JSON.parse(input || '{}').tool_input?.file_path;
  if (file && /\.(ts|js|mjs|css|html|json)$/.test(file) && existsSync('node_modules/.bin')) {
    spawnSync('npx', ['prettier', '--write', '--ignore-unknown', file], { stdio: 'ignore', shell: true });
  }
  process.exit(0);
});
