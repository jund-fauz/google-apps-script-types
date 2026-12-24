// Regenerates src/ from Google's discovery documents, and bumps the version when something changed.
// To add an API: add it here, export it in src/index.ts, and list it in the exports of jsr.json.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { compare, generate, nextVersion } from './generator.ts'
import type { Changes, DiscoveryDoc, Level } from './generator.types.ts'

const APIS: Record<string, string> = {
  admin_directory_v1: 'https://www.googleapis.com/discovery/v1/apis/admin/directory_v1/rest',
  admin_reports_v1: 'https://www.googleapis.com/discovery/v1/apis/admin/reports_v1/rest',
  bigquery_v2: 'https://www.googleapis.com/discovery/v1/apis/bigquery/v2/rest',
  calendar_v3: 'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest',
  classroom_v1: 'https://classroom.googleapis.com/$discovery/rest?version=v1',
  docs_v1: 'https://docs.googleapis.com/$discovery/rest?version=v1',
  drive_v2: 'https://www.googleapis.com/discovery/v1/apis/drive/v2/rest',
  drive_v3: 'https://www.googleapis.com/discovery/v1/apis/drive/v3/rest',
  gmail_v1: 'https://gmail.googleapis.com/$discovery/rest?version=v1',
  licensing_v1: 'https://licensing.googleapis.com/$discovery/rest?version=v1',
  people_v1: 'https://people.googleapis.com/$discovery/rest?version=v1',
  reseller_v1: 'https://reseller.googleapis.com/$discovery/rest?version=v1',
  sheets_v4: 'https://sheets.googleapis.com/$discovery/rest?version=v4',
  slides_v1: 'https://slides.googleapis.com/$discovery/rest?version=v1',
  tagmanager_v2: 'https://tagmanager.googleapis.com/$discovery/rest?version=v2',
  tasks_v1: 'https://tasks.googleapis.com/$discovery/rest?version=v1',
  youtube_v3: 'https://youtube.googleapis.com/$discovery/rest?version=v3',
  youtubeanalytics_v2: 'https://youtubeanalytics.googleapis.com/$discovery/rest?version=v2',
  youtubepartner_v1: 'https://youtubepartner.googleapis.com/$discovery/rest?version=v1'
}
const LEVELS: Level[] = ['none', 'patch', 'minor', 'breaking']
const LIST_LIMIT = 50

const read = (path: string): string => (existsSync(path) ? readFileSync(path, 'utf8').replaceAll('\r\n', '\n') : '')

async function download(url: string): Promise<DiscoveryDoc> {
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) })
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`)
  const doc = await response.json() as DiscoveryDoc
  if (!/^\d{8}$/.test(doc.revision) || !Object.keys(doc.schemas ?? {}).length) throw new Error(`${url}: not a discovery document`)
  return doc
}

function describe(api: string, { added, removed, changed }: Changes): string {
  const list = (title: string, items: string[]) => items.length
    ? `- ${title}:\n${items.slice(0, LIST_LIMIT).map(item => `  - \`${item}\`\n`).join('')}${items.length > LIST_LIMIT ? `  - and ${items.length - LIST_LIMIT} more\n` : ''}`
    : ''
  const lists = list('Removed', removed) + list('Changed', changed) + list('Added', added)
  return `### ${api}\n\n${lists || '- Documentation comments only\n'}`
}

const checked: { date: string, revisions: Record<string, string> } = JSON.parse(read('last-checked.json') || '{"date":"","revisions":{}}')
const today = new Date().toISOString().slice(0, 10)
const docs = await Promise.all(Object.entries(APIS).map(async ([api, url]) => [api, await download(url)] as const))

let level: Level = 'none'
const notes: string[] = []
const files: [string, string][] = []
for (const [api, doc] of docs) {
  // Google's servers do not all update at once: an older revision would undo the newer one
  if (doc.revision < (checked.revisions[api] ?? '')) {
    console.log(`${api}: skipped, revision ${doc.revision} is older than ${checked.revisions[api]}`)
    continue
  }
  checked.revisions[api] = doc.revision
  const path = `src/${api}.ts`, before = read(path), after = generate(doc)
  const changes = before ? compare(before, after) : { level: 'minor' as const, added: ['all schemas'], removed: [], changed: [] }
  console.log(`${api}: revision ${doc.revision}, ${changes.level}`)
  if (changes.level === 'none') continue
  if (LEVELS.indexOf(changes.level) > LEVELS.indexOf(level)) level = changes.level
  notes.push(describe(api, changes))
  files.push([path, after])
}

const manifests = ['package.json', 'jsr.json']
const current: string = JSON.parse(read('jsr.json')).version
const version = nextVersion(current, level)
for (const [path, text] of files) writeFileSync(path, text)
if (level !== 'none') {
  if (version !== current)
    for (const path of manifests) writeFileSync(path, read(path).replace(`"version": "${current}"`, `"version": "${version}"`))
  const heading = version === current ? 'Unreleased (needs a MAJOR version)' : version
  const old = read('CHANGELOG.md').replace(/^# Changelog\n+/, '')
  writeFileSync('CHANGELOG.md', `# Changelog\n\n## ${heading} (${today})\n\n${notes.join('\n')}${old && `\n${old}`}`)
}
writeFileSync('last-checked.json', `${JSON.stringify({ date: today, revisions: checked.revisions }, null, 2)}\n`)

console.log(`Result: ${level}, version ${version}`)
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `level=${level}\nversion=${version}\n`)
if (process.env.NOTES_FILE) writeFileSync(process.env.NOTES_FILE, notes.join('\n'))
