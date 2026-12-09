import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const tempUserData = fs.mkdtempSync(path.join(os.tmpdir(), 'curationist-guide-capture-'))

try {
  // Copy existing %AppData%\curationist (excluding lock/cache files) so live user DB is never modified
  const liveAppData = process.env.APPDATA
    ? path.join(process.env.APPDATA, 'curationist')
    : ''
  if (liveAppData && fs.existsSync(liveAppData)) {
    for (const entry of fs.readdirSync(liveAppData)) {
      if (
        entry === 'logs' ||
        entry.endsWith('-shm') ||
        entry.endsWith('-wal') ||
        entry === 'SingletonLock' ||
        entry === 'SingletonCookie' ||
        entry === 'SingletonSocket' ||
        entry === 'Cache' ||
        entry === 'Code Cache' ||
        entry === 'GPUCache'
      ) {
        continue
      }
      const src = path.join(liveAppData, entry)
      const dst = path.join(tempUserData, entry)
      try {
        fs.cpSync(src, dst, { recursive: true })
      } catch {
        // ignore locked files
      }
    }
  }

  const electronBin = path.join(repoRoot, 'node_modules', 'electron', 'dist', 'electron.exe')
  const res = spawnSync(electronBin, ['.', `--user-data-dir=${tempUserData}`], {
    cwd: repoRoot,
    stdio: 'inherit',
    env: {
      ...process.env,
      CURATIONIST_CAPTURE_GUIDE: '1',
      CURATIONIST_CAPTURE_USER_DATA: tempUserData
    }
  })

  if (res.status !== 0) {
    throw new Error(`Electron screenshot capture exited with status ${res.status}`)
  }
} finally {
  fs.rmSync(tempUserData, { recursive: true, force: true })
}
