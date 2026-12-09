import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')

const bumpKind = (process.argv[2] || 'patch').toLowerCase()
const pkgPath = path.join(repoRoot, 'package.json')
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
const oldVer = String(pkg.version || '1.3.0').trim()
const parts = oldVer.split('.').map((n) => Number.parseInt(n, 10) || 0)
while (parts.length < 3) parts.push(0)
if (bumpKind === 'major') {
  parts[0] += 1
  parts[1] = 0
  parts[2] = 0
} else if (bumpKind === 'minor') {
  parts[1] += 1
  parts[2] = 0
} else {
  parts[2] += 1
}
const newVer = `${parts[0]}.${parts[1]}.${parts[2]}`

pkg.version = newVer
fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8')

// 1. Sync installer/curationist.iss (#define MyAppVersion "x.y.z")
const issPath = path.join(repoRoot, 'installer', 'curationist.iss')
if (fs.existsSync(issPath)) {
  const issContent = fs.readFileSync(issPath, 'utf8')
  const updatedIss = issContent.replace(
    /#define\s+MyAppVersion\s+"[^"]+"/,
    `#define MyAppVersion "${newVer}"`
  )
  fs.writeFileSync(issPath, updatedIss, 'utf8')
}

// 2. Sync native plugin VERSION file if present
const nativeVersionPath = 'e:/production/coding/milkyWay/VERSION'
if (fs.existsSync(nativeVersionPath)) {
  try {
    fs.writeFileSync(nativeVersionPath, `${newVer}\n`, 'utf8')
  } catch {
    // ignore if native repo is absent
  }
}

// 3. Sync vendor/obs-plugin/data/manifest.json (read by OBS Plugin Manager!)
const dataManifestPath = path.join(repoRoot, 'vendor', 'obs-plugin', 'data', 'manifest.json')
let manifestBuf = null
if (fs.existsSync(dataManifestPath)) {
  const dm = JSON.parse(fs.readFileSync(dataManifestPath, 'utf8').replace(/^\uFEFF/, ''))
  dm.id = 'curationist'
  dm.name = 'curationist'
  dm.display_name = 'Curationist'
  dm.version = newVer
  const manifestText = `${JSON.stringify(dm, null, 2)}\n`
  fs.writeFileSync(dataManifestPath, manifestText, 'utf8')
  manifestBuf = Buffer.from(manifestText, 'utf8')
}

// 4. Sync vendor/obs-plugin/curationist-install.json (version + data/manifest.json hash/size)
const obsJsonPath = path.join(repoRoot, 'vendor', 'obs-plugin', 'curationist-install.json')
if (fs.existsSync(obsJsonPath)) {
  const obsJson = JSON.parse(fs.readFileSync(obsJsonPath, 'utf8').replace(/^\uFEFF/, ''))
  obsJson.product = 'Curationist OBS Plugin'
  obsJson.version = newVer
  if (manifestBuf && Array.isArray(obsJson.files)) {
    const entry = obsJson.files.find((f) => f.path === 'data/manifest.json')
    if (entry) {
      entry.size = manifestBuf.length
      entry.sha256 = crypto.createHash('sha256').update(manifestBuf).digest('hex')
    }
  }
  fs.writeFileSync(obsJsonPath, `${JSON.stringify(obsJson, null, 2)}\n`, 'utf8')

  const progDataDir = 'C:/ProgramData/obs-studio/plugins/curationist'
  if (fs.existsSync(progDataDir)) {
    try {
      fs.copyFileSync(obsJsonPath, path.join(progDataDir, 'curationist-install.json'))
      if (fs.existsSync(dataManifestPath)) {
        fs.copyFileSync(dataManifestPath, path.join(progDataDir, 'data', 'manifest.json'))
      }
    } catch {
      // ignore if protected
    }
  }
}

console.log(
  `==> Bumped Curationist version: ${oldVer} -> ${newVer} (package.json, curationist.iss, data/manifest.json, curationist-install.json)`
)
