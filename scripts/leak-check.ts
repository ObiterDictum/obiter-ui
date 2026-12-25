import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

const root = resolve(import.meta.dir, '..')
const allowedRepos = new Set(['obiter', 'obiter-ui', 'scribo', 'stet'])
const allowedDomains = new Set(['agent', 'documents', 'research', 'settings'])
const allowedCompositions = new Set([
  'agent',
  'controls',
  'design-standard',
  'documents',
  'overlays',
  'research',
  'settings',
  'shell',
  'tables',
])
const skipDirs = new Set([
  'node_modules',
  '.git',
  'dist',
  'catalogue-dist',
  'test-results',
  'playwright-report',
])
const binaryExts = new Set([
  '.png',
  '.webp',
  '.jpg',
  '.jpeg',
  '.gif',
  '.ico',
  '.woff',
  '.woff2',
  '.pdf',
  '.zip',
])

interface Finding {
  file: string
  line: number
  rule: string
  excerpt: string
}

interface Rule {
  name: string
  pattern: RegExp
  skipMatch?: (match: string) => boolean
}

const repoPattern = /\bObiterDictum\/([A-Za-z0-9-]+)/g
const homePattern = /\/(?:Users|home)\/[A-Za-z0-9._-]+/
const providerTokenPattern =
  /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|sk-[A-Za-z0-9_-]{20,})\b/
const secretAssignmentPattern =
  /\b(?:secret|token|password|api[_-]?key)\b\s*[:=]\s*['"][A-Za-z0-9+/=_-]{16,}['"]/i
const secretQueryPattern = /[?&]secret=([A-Za-z0-9+/=_-]{16,})/i
const privateKeyPattern = new RegExp(
  ['-----BEGIN ', '[A-Z ]*', 'PRIVATE KEY-----\n'].join(''),
)
const credentialUrlPattern = /https?:\/\/[^\s/:@]+:[^\s/@]+@/i
const legalDocumentUrlPattern =
  /https?:\/\/(?:www\.)?(?:legislation\.gov\.uk\/(?:ukpga|asp|uksi|si|wsi|nia|eur)\/|caselaw\.nationalarchives\.gov\.uk\/(?:ewhc|ewca|uksc|ewfc|ewcop|eat|ukut|ukftt|ukipt)\/)/i
const postcodePattern = /\b(?!ZZ)[A-Z]{1,2}[0-9][A-Z0-9]?\s*[0-9][A-Z]{2}\b/
const docShaPattern = /\b[0-9a-f]{40}\b/i
const emailPattern = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g
const allowedEmailPattern =
  /@(?:[A-Za-z0-9-]+\.)*(?:example|test|invalid)$|@example\.(?:com|org|net)$/i
const syntheticValuePattern = /synthetic|example|demo|test|placeholder/i

const contentRules: Rule[] = [
  { name: 'local user path', pattern: homePattern },
  { name: 'credential-like provider token', pattern: providerTokenPattern },
  {
    name: 'secret or token assignment',
    pattern: secretAssignmentPattern,
    skipMatch: (match) => syntheticValuePattern.test(match),
  },
  {
    name: 'secret query value',
    pattern: secretQueryPattern,
    skipMatch: (match) => syntheticValuePattern.test(match),
  },
  { name: 'private key block', pattern: privateKeyPattern },
  { name: 'credentialed URL', pattern: credentialUrlPattern },
  {
    name: 'concrete caselaw or legislation document URL',
    pattern: legalDocumentUrlPattern,
  },
  { name: 'non-synthetic UK postcode', pattern: postcodePattern },
]

function walk(dir: string): string[] {
  const entries: string[] = []
  for (const name of readdirSync(dir)) {
    if (skipDirs.has(name)) continue
    const full = join(dir, name)
    const stat = statSync(full)
    if (stat.isDirectory()) entries.push(...walk(full))
    else entries.push(full)
  }
  return entries
}

function checkDirectoryAllowlists(rel: string, findings: Finding[]) {
  const domainMatch = /^src\/react\/domains\/([^/]+)\//.exec(rel)
  if (domainMatch && !allowedDomains.has(domainMatch[1])) {
    findings.push({
      file: rel,
      line: 0,
      rule: 'domain outside public allowlist',
      excerpt: rel,
    })
  }
  const compositionMatch = /^catalogue\/compositions\/([^/]+)\//.exec(rel)
  if (compositionMatch && !allowedCompositions.has(compositionMatch[1])) {
    findings.push({
      file: rel,
      line: 0,
      rule: 'catalogue composition outside public allowlist',
      excerpt: rel,
    })
  }
}

function scanText(
  file: string,
  text: string,
  findings: Finding[],
  includeDocSha: boolean,
) {
  const lines = text.split(/\r?\n/)
  for (const [index, line] of lines.entries()) {
    repoPattern.lastIndex = 0
    for (const match of line.matchAll(repoPattern)) {
      if (!allowedRepos.has(match[1])) {
        findings.push({
          file,
          line: index + 1,
          rule: 'repository outside public allowlist',
          excerpt: match[0],
        })
      }
    }
    for (const rule of contentRules) {
      rule.pattern.lastIndex = 0
      const match = rule.pattern.exec(line)
      if (!match) continue
      if (rule.skipMatch?.(match[0])) continue
      findings.push({
        file,
        line: index + 1,
        rule: rule.name,
        excerpt: line.trim().slice(0, 200),
      })
    }
    if (includeDocSha) {
      docShaPattern.lastIndex = 0
      if (docShaPattern.test(line)) {
        findings.push({
          file,
          line: index + 1,
          rule: 'commit SHA in documentation',
          excerpt: line.trim().slice(0, 200),
        })
      }
    }
    emailPattern.lastIndex = 0
    for (const match of line.matchAll(emailPattern)) {
      const email = match[0].replace(/[.,;:]+$/, '')
      if (!allowedEmailPattern.test(email)) {
        findings.push({
          file,
          line: index + 1,
          rule: 'non-synthetic email address',
          excerpt: email,
        })
      }
    }
  }
}

const files = walk(root)
const findings: Finding[] = []
let scanned = 0

for (const full of files) {
  const rel = relative(root, full)
  checkDirectoryAllowlists(rel, findings)
  const ext = full.slice(full.lastIndexOf('.')).toLowerCase()
  if (binaryExts.has(ext)) continue
  let text: string
  try {
    text = readFileSync(full, 'utf8')
  } catch {
    continue
  }
  scanned += 1
  scanText(rel, text, findings, rel.endsWith('.md'))
}

if (existsSync(join(root, '.git'))) {
  try {
    const log = execFileSync('git', ['log', '--format=%B'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
    scanText('git log', log, findings, false)
  } catch {
    void 0
  }
}

console.log(`Leak check scanned ${scanned} text files (${files.length} paths)`)
console.log(
  'Checked: public repository allowlist, domain and catalogue folder allowlists, local user paths, generic secret and token patterns, commit SHAs in documentation, concrete caselaw and legislation URLs, non-synthetic email addresses, UK postcodes outside the synthetic range, and git commit messages.',
)

if (findings.length > 0) {
  for (const finding of findings) {
    console.error(
      `${finding.file}:${finding.line}: [${finding.rule}] ${finding.excerpt}`,
    )
  }
  console.error(`Leak check failed with ${findings.length} finding(s).`)
  process.exit(1)
}

console.log('Leak check passed: 0 findings.')
