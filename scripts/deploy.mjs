import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const project = process.env.CF_PAGES_PROJECT || 'sarsa-art'
const run = (bin, argv) => execFileSync(bin, argv, { stdio: 'inherit' })

run(process.execPath, ['scripts/build.mjs'])
run(process.execPath, ['scripts/verify.mjs'])
run('npx', [
  '--yes',
  'wrangler@4.145.0',
  'pages',
  'deploy',
  'dist',
  '--project-name',
  project,
  '--branch',
  'main',
  '--force',
])
