import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  KEYBOARD_SHORTCUTS,
  USER_GUIDE_GLOSSARY,
  USER_GUIDE_GROUPS,
  USER_GUIDE_SECTIONS,
  type RichTextSegment
} from '../src/data/userGuideData'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'))

function renderMdSegments(segments: RichTextSegment[]): string {
  return segments
    .map((seg) => {
      switch (seg.type) {
        case 'text':
          return seg.text
        case 'bold': {
          const lead = seg.text.match(/^\s*/)?.[0] || ''
          const trail = seg.text.match(/\s*$/)?.[0] || ''
          const inner = seg.text.trim()
          return inner ? `${lead}**${inner}**${trail}` : seg.text
        }
        case 'code': {
          if (seg.text.includes('`')) {
            return `\`\` ${seg.text} \`\``
          }
          return `\`${seg.text}\``
        }
        case 'link':
          return `[${seg.label}](#${seg.targetId})`
      }
    })
    .join('')
}

function buildUserGuideMarkdown(): string {
  const lines: string[] = []
  const sectionsByGroup = new Map<string, typeof USER_GUIDE_SECTIONS>()
  for (const g of USER_GUIDE_GROUPS) sectionsByGroup.set(g.id, [])
  for (const s of USER_GUIDE_SECTIONS) {
    sectionsByGroup.get(s.groupId)?.push(s)
  }

  lines.push('<a id="top"></a>')
  lines.push(`# Curationist v${pkg.version} — Comprehensive User Guide & UX Control Reference`)
  lines.push('')
  lines.push(
    '> A control-by-control visual reference for **Curationist Studio**, organized strictly by UX control with cropped area screenshots, layout navigation links, and an alphabetical [Glossary](#chapter-glossary) with hyperlinked section references next to each defined term.'
  )
  lines.push('')
  lines.push(
    '**Quick Jumps:** [1. Layout Familiarity](#chapter-layout) · [4. Universal Control Surface](#chapter-ucs) · [5. Interactive Tutorial Bar](#chapter-tutorial) · [Keyboard Shortcuts](#keyboard-shortcuts) · [10. Glossary](#chapter-glossary)'
  )
  lines.push('')
  lines.push('---')
  lines.push('')

  // Table of Contents
  lines.push('<a id="table-of-contents"></a>')
  lines.push('## Table of Contents')
  lines.push('')
  for (const group of USER_GUIDE_GROUPS) {
    lines.push(`- [${group.chapterNumber}. ${group.title}](#${group.id})`)
    const children = sectionsByGroup.get(group.id) || []
    for (const sec of children) {
      lines.push(`  - [${sec.sectionNumber} ${sec.title}](#${sec.id})`)
    }
  }
  lines.push(`- [10. Glossary (${USER_GUIDE_GLOSSARY.length} terms)](#chapter-glossary)`)
  lines.push('')
  lines.push('---')
  lines.push('')

  // Chapters 1-9
  for (const group of USER_GUIDE_GROUPS) {
    lines.push(`<a id="${group.id}"></a>`)
    lines.push(`## ${group.chapterNumber}. ${group.title}`)
    lines.push('')
    lines.push(`*${group.subtitle}*`)
    lines.push('')

    if (group.id === 'chapter-layout') {
      lines.push('### Layout Zone Navigation Map')
      lines.push('')
      lines.push('| Zone | Studio Location | Jump Link |')
      lines.push('| :--- | :--- | :--- |')
      for (const g of USER_GUIDE_GROUPS) {
        lines.push(`| **§${g.chapterNumber}. ${g.title}** | ${g.layoutZoneSummary} | [Go to §${g.chapterNumber}](#${g.id}) |`)
      }
      lines.push('')

      lines.push('<a id="keyboard-shortcuts"></a>')
      lines.push('### Global Keyboard Shortcuts')
      lines.push('')
      lines.push('| Shortcut | UX Control | Action |')
      lines.push('| :--- | :--- | :--- |')
      for (const row of KEYBOARD_SHORTCUTS) {
        lines.push(`| \`${row.shortcut}\` | [${row.controlName}](#${row.targetId}) | ${row.action} |`)
      }
      lines.push('')
    }

    const children = sectionsByGroup.get(group.id) || []
    for (const sec of children) {
      lines.push(`<a id="${sec.id}"></a>`)
      const shortcutSuffix = sec.shortcut ? ` — \`${sec.shortcut}\`` : ''
      lines.push(`### ${sec.sectionNumber} ${sec.title}${shortcutSuffix}`)
      lines.push('')
      lines.push(`**Control Type:** ${sec.controlType}`)
      lines.push('')

      if (sec.screenshot) {
        lines.push(`![${sec.screenshot.alt}](screenshots/guide/${sec.screenshot.key})`)
        lines.push(`*${sec.screenshot.caption}*`)
        lines.push('')
      }

      for (const para of sec.description) {
        lines.push(renderMdSegments(para))
        lines.push('')
      }

      if (sec.behaviors.length > 0) {
        for (const bullet of sec.behaviors) {
          lines.push(`- ${renderMdSegments(bullet)}`)
        }
        lines.push('')
      }

      if (sec.related && sec.related.length > 0) {
        const relLinks = sec.related.map((r) => `[${r.label}](#${r.targetId})`).join(' · ')
        lines.push(`**Related Controls:** ${relLinks} · [↑ Back to ToC](#table-of-contents)`)
        lines.push('')
      } else {
        lines.push('[↑ Back to ToC](#table-of-contents)')
        lines.push('')
      }
    }

    lines.push('---')
    lines.push('')
  }

  // Chapter 10: Glossary (Hyperlinked section references immediately next to the term, PRIOR to definition)
  lines.push('<a id="chapter-glossary"></a>')
  lines.push('## 10. Glossary')
  lines.push('')
  lines.push(
    '> Every glossary term below places its hyperlinked section references immediately next to the word being defined, **prior** to its definition.'
  )
  lines.push('')

  const sortedGlossary = [...USER_GUIDE_GLOSSARY].sort((a, b) =>
    a.term.localeCompare(b.term, 'en', { sensitivity: 'base' })
  )

  for (const entry of sortedGlossary) {
    const refsMd = entry.references
      .map((r) => `[${r.sectionNumber} ${r.label}](#${r.targetId})`)
      .join(' · ')
    lines.push(
      `- <a id="${entry.id}"></a>**${entry.term}** (${refsMd}) — ${renderMdSegments(entry.definition)}`
    )
  }

  lines.push('')
  lines.push('[↑ Back to Top](#top)')
  lines.push('')

  return lines.join('\n')
}

function validateInternalLinks(markdown: string): void {
  const declaredAnchors = new Set<string>()
  for (const m of markdown.matchAll(/<a\s+id="([^"]+)"\s*><\/a>/g)) {
    declaredAnchors.add(m[1])
  }

  const broken: string[] = []
  for (const m of markdown.matchAll(/\]\(#([^)]+)\)/g)) {
    const target = m[1]
    if (!declaredAnchors.has(target)) {
      broken.push(target)
    }
  }

  if (broken.length > 0) {
    throw new Error(`Broken internal anchor link(s) in docs/USER_GUIDE.md: ${broken.join(', ')}`)
  }
}

const outPath = path.join(repoRoot, 'docs', 'USER_GUIDE.md')
const markdown = buildUserGuideMarkdown()
validateInternalLinks(markdown)
fs.writeFileSync(outPath, markdown, 'utf8')
console.log(
  `==> Generated ${path.relative(repoRoot, outPath)} (${USER_GUIDE_SECTIONS.length} controls, ${USER_GUIDE_GLOSSARY.length} glossary entries, 0 broken anchors)`
)
