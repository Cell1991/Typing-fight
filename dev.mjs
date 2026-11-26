import { spawn } from 'node:child_process'

const children = [
  spawn('npm', ['--prefix', 'apps/server', 'run', 'dev'], {
    stdio: 'inherit',
    shell: true,
  }),
  spawn('npm', ['--prefix', 'apps/web', 'run', 'dev'], {
    stdio: 'inherit',
    shell: true,
  }),
]

function shutdown() {
  for (const child of children) {
    if (!child.killed) {
      child.kill('SIGINT')
    }
  }
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
