// PostToolUse hook: format the edited file with Prettier. Always exits 0 (never blocks an edit).
// Runs Prettier's bin with node directly: no shell, so a path with spaces or metacharacters stays one argument.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const prettier = 'node_modules/prettier/bin/prettier.cjs';
let input = '';
process.stdin.on('data', (c) => (input += c)).on('end', () => {
  try {
    const file = JSON.parse(input || '{}').tool_input?.file_path;
    if (file && /\.(ts|js|mjs|css|html|json)$/.test(file) && existsSync(prettier)) {
      spawnSync(process.execPath, [prettier, '--write', '--ignore-unknown', file], { stdio: 'ignore' });
    }
  } catch {}
  process.exit(0);
});
