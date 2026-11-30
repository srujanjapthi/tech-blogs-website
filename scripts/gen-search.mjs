// Regenerates src/features/search/searchExtras.generated.ts from the lesson content.
import { spawnSync } from 'node:child_process';

const result = spawnSync('npx', ['vitest', 'run', 'src/features/search/searchExtras.test.ts'], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, UPDATE_SEARCH_INDEX: '1' },
});
process.exit(result.status ?? 1);
