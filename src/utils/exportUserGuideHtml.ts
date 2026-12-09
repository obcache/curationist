import pkg from '../../package.json'
import { GUIDE_IMAGE_URLS } from '../data/guideImages'
import {
  KEYBOARD_SHORTCUTS,
  USER_GUIDE_GLOSSARY,
  USER_GUIDE_GROUPS,
  USER_GUIDE_SECTIONS,
  type GuideControlSection,
  type GuideImageKey,
  type RichTextSegment
} from '../data/userGuideData'

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

async function urlToBase64DataUri(url: string): Promise<string> {
  if (url.startsWith('data:')) return url
  const resp = await fetch(url)
  const blob = await resp.blob()
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Failed to base64-encode guide image'))
      }
    }
    reader.onerror = () => reject(reader.error || new Error('FileReader error'))
    reader.readAsDataURL(blob)
  })
}

async function resolveAllGuideImages(): Promise<Record<GuideImageKey, string>> {
  const keys = Object.keys(GUIDE_IMAGE_URLS) as GuideImageKey[]
  const entries = await Promise.all(
    keys.map(async (key) => {
      try {
        const dataUri = await urlToBase64DataUri(GUIDE_IMAGE_URLS[key])
        return [key, dataUri] as const
      } catch {
        return [key, GUIDE_IMAGE_URLS[key]] as const
      }
    })
  )
  return Object.fromEntries(entries) as Record<GuideImageKey, string>
}

function renderSegmentsHtml(segments: RichTextSegment[]): string {
  return segments
    .map((seg) => {
      switch (seg.type) {
        case 'text':
          return escapeHtml(seg.text)
        case 'bold':
          return `<strong>${escapeHtml(seg.text)}</strong>`
        case 'code':
          return `<code class="ug-code">${escapeHtml(seg.text)}</code>`
        case 'link':
          return `<a class="ug-link" href="#ug-${encodeURIComponent(seg.targetId)}">${escapeHtml(seg.label)}</a>`
      }
    })
    .join('')
}

function renderSectionHtml(
  sec: GuideControlSection,
  images: Record<GuideImageKey, string>
): string {
  const imgSrc = sec.screenshot ? images[sec.screenshot.key] : null
  const searchCorpus = [
    sec.sectionNumber,
    sec.title,
    sec.controlType,
    sec.shortcut || '',
    sec.tutorialSummary,
    ...sec.tutorialSteps
  ]
    .join(' ')
    .toLowerCase()

  const figureHtml =
    sec.screenshot && imgSrc
      ? `<figure class="ug-figure${sec.screenshot.cropped ? ' cropped' : ''}">
          <div class="ug-figure-frame" data-lightbox-src="${escapeHtml(imgSrc)}" data-lightbox-caption="${escapeHtml(sec.screenshot.caption)}" data-lightbox-alt="${escapeHtml(sec.screenshot.alt)}" title="Click to inspect full resolution">
            <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(sec.screenshot.alt)}" loading="lazy" />
            <span class="ug-zoom-pill">Click to Zoom</span>
          </div>
          <figcaption>${escapeHtml(sec.screenshot.caption)}</figcaption>
        </figure>`
      : ''

  const descHtml = sec.description
    .map((para) => `<p class="ug-para">${renderSegmentsHtml(para)}</p>`)
    .join('\n')

  const behaviorsHtml =
    sec.behaviors.length > 0
      ? `<ul class="ug-behavior-list">
          ${sec.behaviors.map((row) => `<li>${renderSegmentsHtml(row)}</li>`).join('\n')}
        </ul>`
      : ''

  const relatedHtml =
    sec.related && sec.related.length > 0
      ? `<div class="ug-related-row">
          <span class="ug-related-label">Related:</span>
          ${sec.related
            .map(
              (rel) =>
                `<a class="ug-related-pill" href="#ug-${encodeURIComponent(rel.targetId)}">${escapeHtml(rel.label)} &rarr;</a>`
            )
            .join('\n')}
        </div>`
      : ''

  return `<article id="ug-${escapeHtml(sec.id)}" class="ug-section-card" data-search="${escapeHtml(searchCorpus)}">
    <div class="ug-section-head">
      <div class="ug-section-title-wrap">
        <span class="ug-sec-num">&sect;${escapeHtml(sec.sectionNumber)}</span>
        <h3 class="ug-sec-title">${escapeHtml(sec.title)}</h3>
      </div>
      <div class="ug-section-badges">
        <span class="ug-badge type">${escapeHtml(sec.controlType)}</span>
        ${sec.shortcut ? `<span class="ug-badge shortcut">${escapeHtml(sec.shortcut)}</span>` : ''}
      </div>
    </div>
    ${figureHtml}
    <div class="ug-section-body">
      ${descHtml}
      ${behaviorsHtml}
      ${relatedHtml}
    </div>
  </article>`
}

export async function generateStandaloneUserGuideHtml(): Promise<string> {
  const images = await resolveAllGuideImages()
  const sectionsByGroup = new Map<string, GuideControlSection[]>()
  for (const g of USER_GUIDE_GROUPS) {
    sectionsByGroup.set(g.id, [])
  }
  for (const sec of USER_GUIDE_SECTIONS) {
    sectionsByGroup.get(sec.groupId)?.push(sec)
  }

  const glossaryLetters = new Map<string, string>()
  for (const entry of USER_GUIDE_GLOSSARY) {
    const ch = entry.term.charAt(0).toUpperCase()
    if (!glossaryLetters.has(ch)) {
      glossaryLetters.set(ch, entry.id)
    }
  }

  const tocGroupsHtml = USER_GUIDE_GROUPS.map((group) => {
    const secs = sectionsByGroup.get(group.id) || []
    return `<div class="ug-toc-group">
      <a class="ug-toc-chapter" href="#ug-${escapeHtml(group.id)}">
        <span class="ug-toc-ch-num">${escapeHtml(group.chapterNumber)}</span>
        <span>${escapeHtml(group.title)}</span>
      </a>
      <div class="ug-toc-children">
        ${secs
          .map(
            (s) => `<a class="ug-toc-item" href="#ug-${escapeHtml(s.id)}">
              <span class="ug-toc-sec-num">${escapeHtml(s.sectionNumber)}</span>
              <span>${escapeHtml(s.title)}</span>
            </a>`
          )
          .join('\n')}
      </div>
    </div>`
  }).join('\n')

  const chaptersHtml = USER_GUIDE_GROUPS.map((group) => {
    const secs = sectionsByGroup.get(group.id) || []
    return `<section id="ug-${escapeHtml(group.id)}" class="ug-chapter">
      <div class="ug-chapter-banner">
        <div class="ug-chapter-kicker">CHAPTER ${escapeHtml(group.chapterNumber)}</div>
        <h2 class="ug-chapter-title">${escapeHtml(group.title)}</h2>
        <p class="ug-chapter-subtitle">${escapeHtml(group.subtitle)}</p>
        <div class="ug-chapter-zone"><strong>Layout Zone:</strong> ${escapeHtml(group.layoutZoneSummary)}</div>
      </div>
      <div class="ug-chapter-sections">
        ${secs.map((s) => renderSectionHtml(s, images)).join('\n')}
      </div>
    </section>`
  }).join('\n')

  const shortcutsHtml = KEYBOARD_SHORTCUTS.map(
    (row) => `<tr>
      <td><kbd class="ug-kbd">${escapeHtml(row.shortcut)}</kbd></td>
      <td><a class="ug-link" href="#ug-${encodeURIComponent(row.targetId)}">${escapeHtml(row.controlName)}</a></td>
      <td>${escapeHtml(row.action)}</td>
    </tr>`
  ).join('\n')

  const glossaryNavHtml = Array.from(glossaryLetters.entries())
    .map(
      ([letter, entryId]) =>
        `<a class="ug-glossary-letter" href="#ug-${encodeURIComponent(entryId)}">${escapeHtml(letter)}</a>`
    )
    .join('\n')

  const glossaryEntriesHtml = USER_GUIDE_GLOSSARY.map((entry) => {
    const defText = entry.definition
      .map((s) => ('text' in s ? s.text : s.label))
      .join(' ')
    const searchCorpus = `${entry.term} ${defText}`.toLowerCase()
    return `<article id="ug-${escapeHtml(entry.id)}" class="ug-glossary-entry" data-search="${escapeHtml(searchCorpus)}">
      <div class="ug-glossary-entry-head">
        <h4 class="ug-glossary-term">${escapeHtml(entry.term)}</h4>
        <div class="ug-glossary-refs">
          ${entry.references
            .map(
              (r) =>
                `<a class="ug-glossary-ref-pill" href="#ug-${encodeURIComponent(r.targetId)}">${escapeHtml(r.sectionNumber)} ${escapeHtml(r.label)}</a>`
            )
            .join('\n')}
        </div>
      </div>
      <p class="ug-glossary-def">${renderSegmentsHtml(entry.definition)}</p>
    </article>`
  }).join('\n')

  const brandSvg = `<svg width="24" height="24" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="cg1" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="55%" stop-color="#00f0b5"/>
        <stop offset="100%" stop-color="#a855f7"/>
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="56" height="56" rx="14" fill="#13161e" stroke="url(#cg1)" stroke-width="3.5"/>
    <path d="M43 22.5C39.8 18.8 35.1 17 29.8 17C20.5 17 14 23.4 14 32C14 40.6 20.5 47 29.8 47C35.2 47 40 45 43.2 41.2" stroke="url(#cg1)" stroke-width="6" stroke-linecap="round"/>
    <circle cx="45" cy="32" r="4.5" fill="#00f0b5"/>
  </svg>`

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Curationist v${escapeHtml(pkg.version)} — Comprehensive User Guide &amp; UX Control Reference</title>
  <style>
    :root {
      --bg-app: #111318;
      --bg-sidebar: #161920;
      --bg-card: #1a1e26;
      --bg-card-elev: #202530;
      --border: #2a303d;
      --border-strong: #394152;
      --fg-primary: #d4dce8;
      --fg-bright: #f4f7fb;
      --fg-muted: #8b95a5;
      --accent-sky: #38bdf8;
      --accent-emerald: #00f0b5;
      --accent-amber: #f59e0b;
      --accent-purple: #c084fc;
      --font-ui: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
      --font-mono: 'Cascadia Code', 'Fira Code', Consolas, 'Courier New', monospace;
    }

    * { box-sizing: border-box; }

    html {
      scroll-behavior: smooth;
      background: var(--bg-app);
      color: var(--fg-primary);
      font-family: var(--font-ui);
      font-size: 14px;
      line-height: 1.6;
    }

    body {
      margin: 0;
      min-height: 100vh;
      background: var(--bg-app);
      color: var(--fg-primary);
    }

    a { color: var(--accent-sky); text-decoration: none; }
    a:hover { text-decoration: underline; }

    .ug-topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 10px 18px;
      background: rgba(20, 23, 30, 0.96);
      border-bottom: 1px solid var(--border);
      backdrop-filter: blur(8px);
    }

    .ug-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .ug-brand-title {
      font-size: 14.5px;
      font-weight: 700;
      color: var(--fg-bright);
      letter-spacing: 0.2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .ug-version-pill {
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 700;
      color: var(--accent-emerald);
      background: rgba(0, 240, 181, 0.12);
      border: 1px solid rgba(0, 240, 181, 0.35);
      border-radius: 999px;
      padding: 1px 8px;
      flex-shrink: 0;
    }

    .ug-topbar-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }

    .ug-search-input {
      width: 260px;
      padding: 6px 10px;
      border-radius: 5px;
      border: 1px solid var(--border-strong);
      background: #0e1015;
      color: var(--fg-bright);
      font-size: 12.5px;
      outline: none;
    }

    .ug-search-input:focus {
      border-color: var(--accent-sky);
      box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.2);
    }

    .ug-nav-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 5px 10px;
      border-radius: 5px;
      border: 1px solid var(--border-strong);
      background: #202530;
      color: var(--fg-primary);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }

    .ug-nav-btn:hover {
      border-color: var(--accent-sky);
      color: var(--fg-bright);
      text-decoration: none;
    }

    .ug-shell {
      display: grid;
      grid-template-columns: 290px minmax(0, 1fr);
      max-width: 1520px;
      margin: 0 auto;
    }

    .ug-sidebar {
      position: sticky;
      top: 49px;
      height: calc(100vh - 49px);
      overflow-y: auto;
      padding: 16px 14px 28px;
      background: var(--bg-sidebar);
      border-right: 1px solid var(--border);
    }

    .ug-toc-heading {
      font-family: var(--font-mono);
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: var(--fg-muted);
      margin: 0 0 10px 6px;
    }

    .ug-toc-group { margin-bottom: 10px; }

    .ug-toc-chapter {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 6px 8px;
      border-radius: 5px;
      font-size: 12.5px;
      font-weight: 700;
      color: var(--fg-bright);
      background: rgba(255, 255, 255, 0.03);
    }

    .ug-toc-chapter:hover {
      background: rgba(56, 189, 248, 0.12);
      text-decoration: none;
    }

    .ug-toc-ch-num {
      font-family: var(--font-mono);
      font-size: 10.5px;
      color: var(--accent-sky);
      background: rgba(56, 189, 248, 0.14);
      border-radius: 4px;
      padding: 0 5px;
    }

    .ug-toc-children {
      display: flex;
      flex-direction: column;
      margin-top: 3px;
      padding-left: 8px;
      border-left: 1px solid var(--border);
      margin-left: 12px;
    }

    .ug-toc-item {
      display: flex;
      align-items: baseline;
      gap: 6px;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      color: var(--fg-muted);
    }

    .ug-toc-item:hover {
      color: var(--fg-bright);
      background: rgba(255, 255, 255, 0.05);
      text-decoration: none;
    }

    .ug-toc-sec-num {
      font-family: var(--font-mono);
      font-size: 10.5px;
      color: #6b7688;
      flex-shrink: 0;
    }

    .ug-main {
      padding: 26px 34px 72px;
      min-width: 0;
    }

    .ug-hero {
      padding: 24px 26px;
      border-radius: 10px;
      background: linear-gradient(135deg, #182130 0%, #151822 55%, #1c1629 100%);
      border: 1px solid #303a4d;
      margin-bottom: 28px;
    }

    .ug-hero h1 {
      margin: 0 0 8px;
      font-size: 24px;
      color: var(--fg-bright);
    }

    .ug-hero p {
      margin: 0 0 14px;
      color: #b7c3d4;
      max-width: 860px;
    }

    .ug-hero-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .ug-hero-pill {
      display: inline-flex;
      align-items: center;
      padding: 5px 11px;
      border-radius: 999px;
      background: rgba(56, 189, 248, 0.12);
      border: 1px solid rgba(56, 189, 248, 0.32);
      color: #bae6fd;
      font-size: 12px;
      font-weight: 600;
    }

    .ug-hero-pill:hover {
      background: rgba(56, 189, 248, 0.22);
      color: #ffffff;
      text-decoration: none;
    }

    .ug-chapter {
      margin-bottom: 36px;
      scroll-margin-top: 64px;
    }

    .ug-chapter-banner {
      padding: 16px 20px;
      border-radius: 8px;
      background: linear-gradient(90deg, rgba(56, 189, 248, 0.12), rgba(0, 240, 181, 0.05) 70%, transparent);
      border: 1px solid var(--border);
      border-left: 4px solid var(--accent-sky);
      margin-bottom: 16px;
    }

    .ug-chapter-kicker {
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 1px;
      color: var(--accent-sky);
    }

    .ug-chapter-title {
      margin: 2px 0 4px;
      font-size: 20px;
      color: var(--fg-bright);
    }

    .ug-chapter-subtitle {
      margin: 0 0 8px;
      color: #b5c0d0;
    }

    .ug-chapter-zone {
      font-size: 12.5px;
      color: var(--fg-muted);
    }

    .ug-chapter-sections {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .ug-section-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 18px 20px;
      scroll-margin-top: 68px;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }

    .ug-section-card.ug-pulse,
    .ug-glossary-entry.ug-pulse {
      border-color: var(--accent-emerald);
      box-shadow: 0 0 0 2px rgba(0, 240, 181, 0.28);
    }

    .ug-section-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 12px;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    }

    .ug-section-title-wrap {
      display: flex;
      align-items: center;
      gap: 9px;
      flex-wrap: wrap;
    }

    .ug-sec-num {
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 800;
      color: var(--accent-emerald);
      background: rgba(0, 240, 181, 0.12);
      border: 1px solid rgba(0, 240, 181, 0.3);
      border-radius: 4px;
      padding: 1px 7px;
    }

    .ug-sec-title {
      margin: 0;
      font-size: 16.5px;
      color: var(--fg-bright);
    }

    .ug-section-badges {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .ug-badge {
      font-family: var(--font-mono);
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 4px;
      border: 1px solid var(--border-strong);
      background: #141821;
      color: #a9b4c6;
    }

    .ug-badge.shortcut {
      color: #fde68a;
      border-color: rgba(245, 158, 11, 0.45);
      background: rgba(245, 158, 11, 0.12);
    }

    .ug-figure {
      margin: 12px 0 14px;
      background: #0d0f14;
      border: 1px solid var(--border);
      border-radius: 7px;
      padding: 10px;
    }

    .ug-figure-frame {
      position: relative;
      cursor: zoom-in;
      text-align: center;
      overflow: hidden;
      border-radius: 5px;
    }

    .ug-figure-frame img {
      max-width: 100%;
      max-height: 460px;
      width: auto;
      height: auto;
      display: inline-block;
      border-radius: 4px;
      border: 1px solid #262c38;
    }

    .ug-zoom-pill {
      position: absolute;
      right: 10px;
      bottom: 10px;
      padding: 3px 8px;
      border-radius: 999px;
      background: rgba(13, 15, 20, 0.84);
      border: 1px solid rgba(56, 189, 248, 0.45);
      color: #e0f2fe;
      font-size: 11px;
      font-weight: 600;
      opacity: 0;
      transition: opacity 0.15s ease;
    }

    .ug-figure-frame:hover .ug-zoom-pill { opacity: 1; }

    .ug-figure figcaption {
      margin-top: 8px;
      font-size: 12px;
      color: var(--fg-muted);
      text-align: center;
    }

    .ug-para { margin: 0 0 10px; }

    .ug-behavior-list {
      margin: 8px 0 0;
      padding-left: 20px;
    }

    .ug-behavior-list li { margin-bottom: 6px; }

    .ug-code {
      font-family: var(--font-mono);
      font-size: 12px;
      padding: 1px 5px;
      border-radius: 4px;
      background: #10131a;
      border: 1px solid #2a3140;
      color: #93c5fd;
    }

    .ug-link {
      color: var(--accent-sky);
      font-weight: 600;
      border-bottom: 1px dotted rgba(56, 189, 248, 0.55);
    }

    .ug-link:hover {
      color: #bae6fd;
      text-decoration: none;
      border-bottom-style: solid;
    }

    .ug-related-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 7px;
      margin-top: 12px;
      padding-top: 10px;
      border-top: 1px dashed rgba(255, 255, 255, 0.08);
    }

    .ug-related-label {
      font-size: 11.5px;
      font-weight: 700;
      color: var(--fg-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .ug-related-pill {
      padding: 2px 9px;
      border-radius: 999px;
      background: rgba(56, 189, 248, 0.1);
      border: 1px solid rgba(56, 189, 248, 0.3);
      font-size: 12px;
      color: #bae6fd;
    }

    .ug-related-pill:hover {
      background: rgba(56, 189, 248, 0.22);
      text-decoration: none;
    }

    .ug-table {
      width: 100%;
      border-collapse: collapse;
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 8px;
      overflow: hidden;
    }

    .ug-table th, .ug-table td {
      padding: 10px 14px;
      border-bottom: 1px solid var(--border);
      text-align: left;
    }

    .ug-table th {
      background: #151922;
      color: var(--fg-bright);
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.6px;
    }

    .ug-kbd {
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 4px;
      background: #0d1017;
      border: 1px solid #40495d;
      color: #fde68a;
    }

    .ug-glossary-az {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 16px;
    }

    .ug-glossary-letter {
      width: 28px;
      height: 28px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 5px;
      background: var(--bg-card);
      border: 1px solid var(--border-strong);
      font-family: var(--font-mono);
      font-weight: 700;
      color: var(--accent-sky);
    }

    .ug-glossary-letter:hover {
      background: rgba(56, 189, 248, 0.18);
      text-decoration: none;
    }

    .ug-glossary-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .ug-glossary-entry {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 14px 18px;
      scroll-margin-top: 68px;
    }

    .ug-glossary-entry-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 6px;
    }

    .ug-glossary-term {
      margin: 0;
      font-size: 15px;
      color: var(--fg-bright);
    }

    .ug-glossary-refs {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .ug-glossary-ref-pill {
      font-family: var(--font-mono);
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 999px;
      background: rgba(0, 240, 181, 0.1);
      border: 1px solid rgba(0, 240, 181, 0.3);
      color: #a7f3d0;
    }

    .ug-glossary-ref-pill:hover {
      background: rgba(0, 240, 181, 0.22);
      text-decoration: none;
    }

    .ug-glossary-def { margin: 0; color: #c7d2e2; }

    .ug-footer {
      margin-top: 40px;
      padding-top: 18px;
      border-top: 1px solid var(--border);
      color: var(--fg-muted);
      font-size: 12px;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
    }

    .ug-hidden { display: none !important; }

    .ug-lightbox {
      position: fixed;
      inset: 0;
      z-index: 100;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: rgba(5, 7, 11, 0.88);
      backdrop-filter: blur(5px);
    }

    .ug-lightbox.open { display: flex; }

    .ug-lightbox-box {
      max-width: 94vw;
      max-height: 92vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      background: #141821;
      border: 1px solid #3c465a;
      border-radius: 10px;
      padding: 14px;
    }

    .ug-lightbox-box img {
      max-width: 90vw;
      max-height: 80vh;
      border-radius: 6px;
    }

    .ug-lightbox-cap {
      color: #cbd5e1;
      font-size: 13px;
      text-align: center;
    }

    @media (max-width: 920px) {
      .ug-shell { grid-template-columns: 1fr; }
      .ug-sidebar {
        position: static;
        height: auto;
        border-right: none;
        border-bottom: 1px solid var(--border);
      }
      .ug-main { padding: 18px 16px 48px; }
      .ug-search-input { width: 170px; }
    }

    @media print {
      .ug-topbar, .ug-sidebar, .ug-lightbox { display: none !important; }
      .ug-shell { display: block; }
      body { background: #ffffff; color: #111111; }
    }
  </style>
</head>
<body>
  <header class="ug-topbar" id="ug-top">
    <div class="ug-brand">
      ${brandSvg}
      <span class="ug-brand-title">Curationist &mdash; Comprehensive User Guide &amp; Control Reference</span>
      <span class="ug-version-pill">v${escapeHtml(pkg.version)}</span>
    </div>
    <div class="ug-topbar-actions">
      <input id="ug-search" class="ug-search-input" type="search" placeholder="Filter controls, shortcuts, or glossary..." />
      <a class="ug-nav-btn" href="#ug-chapter-shortcuts">Shortcuts</a>
      <a class="ug-nav-btn" href="#ug-chapter-glossary">Glossary</a>
      <a class="ug-nav-btn" href="#ug-top">&uarr; Top</a>
    </div>
  </header>

  <div class="ug-shell">
    <aside class="ug-sidebar" aria-label="Table of Contents">
      <div class="ug-toc-heading">Table of Contents</div>
      ${tocGroupsHtml}
      <div class="ug-toc-group">
        <a class="ug-toc-chapter" href="#ug-chapter-shortcuts">
          <span class="ug-toc-ch-num">&\#9000;</span>
          <span>Keyboard Shortcuts</span>
        </a>
      </div>
      <div class="ug-toc-group">
        <a class="ug-toc-chapter" href="#ug-chapter-glossary">
          <span class="ug-toc-ch-num">A&ndash;Z</span>
          <span>Hyperlinked Glossary</span>
        </a>
      </div>
    </aside>

    <main class="ug-main">
      <div class="ug-hero">
        <h1>Curationist User Guide &amp; UX Control Reference</h1>
        <p>
          Portable standalone documentation for Curationist v${escapeHtml(pkg.version)}. Every screenshot, stylesheet,
          and internal cross-reference is self-contained in this HTML file so you can read offline or publish directly
          to the web without losing interactive hyperlinks.
        </p>
        <div class="ug-hero-pills">
          ${USER_GUIDE_GROUPS.map(
            (g) =>
              `<a class="ug-hero-pill" href="#ug-${escapeHtml(g.id)}">Ch. ${escapeHtml(g.chapterNumber)}: ${escapeHtml(g.title)}</a>`
          ).join('\n')}
          <a class="ug-hero-pill" href="#ug-chapter-shortcuts">Keyboard Shortcuts</a>
          <a class="ug-hero-pill" href="#ug-chapter-glossary">A&ndash;Z Glossary</a>
        </div>
      </div>

      ${chaptersHtml}

      <section id="ug-chapter-shortcuts" class="ug-chapter">
        <div class="ug-chapter-banner">
          <div class="ug-chapter-kicker">QUICK REFERENCE</div>
          <h2 class="ug-chapter-title">Keyboard Shortcuts</h2>
          <p class="ug-chapter-subtitle">Global hotkeys available across Curationist workspaces.</p>
        </div>
        <table class="ug-table">
          <thead>
            <tr>
              <th>Shortcut</th>
              <th>Control</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${shortcutsHtml}
          </tbody>
        </table>
      </section>

      <section id="ug-chapter-glossary" class="ug-chapter">
        <div class="ug-chapter-banner">
          <div class="ug-chapter-kicker">INDEX</div>
          <h2 class="ug-chapter-title">Alphabetical Hyperlinked Glossary</h2>
          <p class="ug-chapter-subtitle">Click any letter or reference pill to jump directly to the related control walkthrough.</p>
        </div>
        <div class="ug-glossary-az">${glossaryNavHtml}</div>
        <div class="ug-glossary-list">${glossaryEntriesHtml}</div>
      </section>

      <footer class="ug-footer">
        <span>Curationist v${escapeHtml(pkg.version)} &mdash; Standalone Portable User Guide</span>
        <span>Self-contained HTML with embedded styles &amp; base64 screenshots</span>
      </footer>
    </main>
  </div>

  <div id="ug-lightbox" class="ug-lightbox" role="dialog" aria-modal="true">
    <div class="ug-lightbox-box">
      <img id="ug-lightbox-img" src="" alt="" />
      <div id="ug-lightbox-cap" class="ug-lightbox-cap"></div>
    </div>
  </div>

  <script>
    (function () {
      var search = document.getElementById('ug-search');
      if (search) {
        search.addEventListener('input', function () {
          var q = (search.value || '').trim().toLowerCase();
          var cards = document.querySelectorAll('[data-search]');
          for (var i = 0; i < cards.length; i++) {
            var el = cards[i];
            var hay = el.getAttribute('data-search') || '';
            if (!q || hay.indexOf(q) !== -1) {
              el.classList.remove('ug-hidden');
            } else {
              el.classList.add('ug-hidden');
            }
          }
        });
      }

      function pulseHash() {
        var hash = window.location.hash;
        if (!hash || hash.length < 2) return;
        var target = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (!target) return;
        target.classList.remove('ug-pulse');
        void target.offsetWidth;
        target.classList.add('ug-pulse');
        setTimeout(function () { target.classList.remove('ug-pulse'); }, 1500);
      }
      window.addEventListener('hashchange', pulseHash);

      var lb = document.getElementById('ug-lightbox');
      var lbImg = document.getElementById('ug-lightbox-img');
      var lbCap = document.getElementById('ug-lightbox-cap');
      var frames = document.querySelectorAll('[data-lightbox-src]');
      for (var j = 0; j < frames.length; j++) {
        frames[j].addEventListener('click', function () {
          lbImg.src = this.getAttribute('data-lightbox-src') || '';
          lbImg.alt = this.getAttribute('data-lightbox-alt') || '';
          lbCap.textContent = this.getAttribute('data-lightbox-caption') || '';
          lb.classList.add('open');
        });
      }
      if (lb) {
        lb.addEventListener('click', function () { lb.classList.remove('open'); });
      }
      window.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && lb) lb.classList.remove('open');
      });
    })();
  </script>
</body>
</html>
`
}
