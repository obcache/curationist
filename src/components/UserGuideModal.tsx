import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowUp,
  BookOpen,
  Check,
  Download,
  ExternalLink,
  Keyboard,
  LayoutGrid,
  Search,
  Sparkles,
  X,
  ZoomIn
} from 'lucide-react'
import pkg from '../../package.json'
import { GUIDE_IMAGE_URLS } from '../data/guideImages'
import {
  KEYBOARD_SHORTCUTS,
  USER_GUIDE_GLOSSARY,
  USER_GUIDE_GROUPS,
  USER_GUIDE_SECTIONS,
  type GuideControlSection,
  type RichTextSegment
} from '../data/userGuideData'
import { generateStandaloneUserGuideHtml } from '../utils/exportUserGuideHtml'
import { BrandLogo } from './BrandLogo'

interface UserGuideModalProps {
  initialSectionId?: string | null
  onClose: () => void
}

export const UserGuideModal: React.FC<UserGuideModalProps> = ({
  initialSectionId,
  onClose
}) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeAnchorId, setActiveAnchorId] = useState<string>(
    initialSectionId || 'layout-overview'
  )
  const [highlightedAnchorId, setHighlightedAnchorId] = useState<string | null>(null)
  const [exportStatus, setExportStatus] = useState<'idle' | 'exporting' | 'saved'>('idle')
  const [lightboxImage, setLightboxImage] = useState<{
    src: string
    caption: string
    alt: string
  } | null>(null)

  const handleDownloadHtml = async () => {
    if (exportStatus === 'exporting') return
    setExportStatus('exporting')
    try {
      const html = await generateStandaloneUserGuideHtml()
      const filename = `Curationist-User-Guide-v${pkg.version}.html`
      if (window.curationist?.saveUserGuideHtml) {
        const res = await window.curationist.saveUserGuideHtml(html, filename)
        if (res.saved) {
          setExportStatus('saved')
          setTimeout(() => setExportStatus('idle'), 2600)
          return
        }
        setExportStatus('idle')
        return
      }
      // Browser fallback
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      setExportStatus('saved')
      setTimeout(() => setExportStatus('idle'), 2600)
    } catch {
      setExportStatus('idle')
    }
  }

  const contentScrollRef = useRef<HTMLDivElement | null>(null)
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const scrollToAnchor = (targetId: string) => {
    const container = contentScrollRef.current
    if (!container) return
    const el = container.querySelector<HTMLElement>(`#ug-${CSS.escape(targetId)}`)
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setActiveAnchorId(targetId)
    setHighlightedAnchorId(targetId)
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current)
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedAnchorId((cur) => (cur === targetId ? null : cur))
    }, 1500)
  }

  useEffect(() => {
    if (initialSectionId) {
      const timer = setTimeout(() => {
        scrollToAnchor(initialSectionId)
      }, 60)
      return () => clearTimeout(timer)
    }
  }, [initialSectionId])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        if (lightboxImage) {
          setLightboxImage(null)
        } else {
          onClose()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => {
      window.removeEventListener('keydown', onKeyDown, true)
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current)
    }
  }, [lightboxImage, onClose])

  const sectionsByGroup = useMemo(() => {
    const map = new Map<string, GuideControlSection[]>()
    for (const g of USER_GUIDE_GROUPS) {
      map.set(g.id, [])
    }
    for (const sec of USER_GUIDE_SECTIONS) {
      const arr = map.get(sec.groupId)
      if (arr) arr.push(sec)
    }
    return map
  }, [])

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredSections = useMemo(() => {
    if (!normalizedQuery) return USER_GUIDE_SECTIONS
    return USER_GUIDE_SECTIONS.filter((sec) => {
      if (
        sec.title.toLowerCase().includes(normalizedQuery) ||
        sec.sectionNumber.toLowerCase().includes(normalizedQuery) ||
        sec.controlType.toLowerCase().includes(normalizedQuery) ||
        sec.tutorialSummary.toLowerCase().includes(normalizedQuery) ||
        (sec.shortcut && sec.shortcut.toLowerCase().includes(normalizedQuery))
      ) {
        return true
      }
      return sec.tutorialSteps.some((s) => s.toLowerCase().includes(normalizedQuery))
    })
  }, [normalizedQuery])

  const filteredSectionIds = useMemo(
    () => new Set(filteredSections.map((s) => s.id)),
    [filteredSections]
  )

  const filteredGlossary = useMemo(() => {
    if (!normalizedQuery) return USER_GUIDE_GLOSSARY
    return USER_GUIDE_GLOSSARY.filter((entry) => {
      if (entry.term.toLowerCase().includes(normalizedQuery)) return true
      return entry.definition.some((seg) =>
        'text' in seg
          ? seg.text.toLowerCase().includes(normalizedQuery)
          : seg.label.toLowerCase().includes(normalizedQuery)
      )
    })
  }, [normalizedQuery])

  const glossaryLetters = useMemo(() => {
    const map = new Map<string, string>()
    for (const entry of filteredGlossary) {
      const ch = entry.term.charAt(0).toUpperCase()
      if (!map.has(ch)) {
        map.set(ch, entry.id)
      }
    }
    return Array.from(map.entries())
  }, [filteredGlossary])

  const renderSegments = (segments: RichTextSegment[], keyPrefix: string) =>
    segments.map((seg, i) => {
      const key = `${keyPrefix}-${i}`
      switch (seg.type) {
        case 'text':
          return <React.Fragment key={key}>{seg.text}</React.Fragment>
        case 'bold':
          return <strong key={key}>{seg.text}</strong>
        case 'code':
          return (
            <code key={key} className="ug-inline-code">
              {seg.text}
            </code>
          )
        case 'link':
          return (
            <button
              key={key}
              type="button"
              className="ug-inline-link"
              onClick={() => scrollToAnchor(seg.targetId)}
            >
              {seg.label}
            </button>
          )
      }
    })

  return (
    <div
      className="modal-backdrop user-guide-backdrop"
      onMouseDown={(e) => {
        e.currentTarget.dataset.backdropDown = e.target === e.currentTarget ? '1' : '0'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && e.currentTarget.dataset.backdropDown === '1') {
          onClose()
        }
        e.currentTarget.dataset.backdropDown = '0'
      }}
    >
      <div className="modal-window user-guide-window" onClick={(e) => e.stopPropagation()}>
        {/* Top Modal Header */}
        <div className="modal-header user-guide-header">
          <div className="user-guide-brand">
            <BrandLogo size={20} />
            <BookOpen size={15} color="#38bdf8" />
            <span className="user-guide-title">
              Curationist — Comprehensive User Guide &amp; UX Control Reference
            </span>
            <span className="user-guide-version">v{pkg.version}</span>
          </div>

          <div className="user-guide-header-actions">
            <div className="ug-search-wrap">
              <Search size={12} className="ug-search-icon" />
              <input
                type="text"
                className="vscode-input ug-search-input"
                placeholder="Search controls, shortcuts, or glossary..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="icon-btn ug-search-clear"
                  onClick={() => setSearchQuery('')}
                  title="Clear search"
                >
                  <X size={11} />
                </button>
              )}
            </div>

            <button
              type="button"
              className="vscode-btn primary"
              onClick={() => void handleDownloadHtml()}
              disabled={exportStatus === 'exporting'}
              title="Download a self-contained portable HTML User Guide (with embedded CSS, working internal hyperlinks, and base64 screenshots) for offline reading or web hosting"
            >
              {exportStatus === 'saved' ? (
                <>
                  <Check size={12} /> Saved HTML
                </>
              ) : (
                <>
                  <Download size={12} />{' '}
                  {exportStatus === 'exporting' ? 'Exporting...' : 'Download HTML'}
                </>
              )}
            </button>

            <button
              type="button"
              className="vscode-btn"
              onClick={() => scrollToAnchor('chapter-glossary')}
              title="Jump to Alphabetical Glossary"
            >
              Glossary
            </button>

            <button
              type="button"
              className="vscode-btn"
              onClick={() => scrollToAnchor('ug-top')}
              title="Scroll to Top"
            >
              <ArrowUp size={12} /> Top
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              title="Close User Guide (Esc / F1)"
              aria-label="Close User Guide"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Two-Pane Body: Persistent ToC Sidebar + Scrollable Content */}
        <div className="user-guide-body">
          <aside className="user-guide-toc" aria-label="Table of Contents">
            <div className="ug-toc-heading">Table of Contents</div>
            <div className="ug-toc-list">
              {USER_GUIDE_GROUPS.map((group) => {
                const groupSections = (sectionsByGroup.get(group.id) || []).filter((s) =>
                  filteredSectionIds.has(s.id)
                )
                if (normalizedQuery && groupSections.length === 0) return null
                return (
                  <div key={group.id} className="ug-toc-group">
                    <button
                      type="button"
                      className={`ug-toc-group-btn ${activeAnchorId === group.id ? 'active' : ''}`}
                      onClick={() => scrollToAnchor(group.id)}
                    >
                      <span className="ug-toc-num">§{group.chapterNumber}</span>
                      <span>{group.title}</span>
                    </button>
                    <div className="ug-toc-subitems">
                      {groupSections.map((sec) => (
                        <button
                          key={sec.id}
                          type="button"
                          className={`ug-toc-item-btn ${activeAnchorId === sec.id ? 'active' : ''}`}
                          onClick={() => scrollToAnchor(sec.id)}
                        >
                          <span className="ug-toc-subnum">{sec.sectionNumber}</span>
                          <span className="ug-toc-sublabel">{sec.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}

              <div className="ug-toc-group">
                <button
                  type="button"
                  className={`ug-toc-group-btn ${activeAnchorId === 'chapter-glossary' ? 'active' : ''}`}
                  onClick={() => scrollToAnchor('chapter-glossary')}
                >
                  <span className="ug-toc-num">§10</span>
                  <span>Glossary ({filteredGlossary.length})</span>
                </button>
              </div>
            </div>
          </aside>

          <main className="user-guide-content" ref={contentScrollRef}>
            <div id="ug-ug-top" className="ug-hero">
              <div className="ug-hero-eyebrow">
                <Sparkles size={13} color="#00f0b5" />
                <span>Scholarly Reference &amp; Control-by-Control Manual</span>
              </div>
              <h1>Curationist Studio User Guide</h1>
              <p>
                Every section below is organized strictly by <strong>UX Control</strong> with cropped
                screenshots of meaningful interface areas, internal cross-reference links, and an
                alphabetical{' '}
                <button
                  type="button"
                  className="ug-inline-link"
                  onClick={() => scrollToAnchor('chapter-glossary')}
                >
                  Glossary
                </button>{' '}
                with hyperlinked section references next to every term. For learn-by-doing guidance,
                arm the{' '}
                <button
                  type="button"
                  className="ug-inline-link"
                  onClick={() => scrollToAnchor('ucs-master-tutorial')}
                >
                  Tutorial LED
                </button>{' '}
                in Master Row 1 and hover any control for 2 seconds.
              </p>

              {/* Quick Layout Navigation Cards */}
              <div className="ug-quick-grid">
                {USER_GUIDE_GROUPS.map((group) => (
                  <button
                    key={group.id}
                    type="button"
                    className="ug-quick-card"
                    onClick={() => scrollToAnchor(group.id)}
                  >
                    <div className="ug-quick-card-top">
                      <span className="ug-section-pill">§{group.chapterNumber}</span>
                      <ExternalLink size={11} className="ug-quick-arrow" />
                    </div>
                    <div className="ug-quick-title">{group.title}</div>
                    <div className="ug-quick-zone">{group.layoutZoneSummary}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Chapters 1 through 9 */}
            {USER_GUIDE_GROUPS.map((group) => {
              const groupSections = (sectionsByGroup.get(group.id) || []).filter((s) =>
                filteredSectionIds.has(s.id)
              )
              if (normalizedQuery && groupSections.length === 0) return null

              return (
                <section
                  key={group.id}
                  id={`ug-${group.id}`}
                  className={`ug-chapter ${highlightedAnchorId === group.id ? 'ug-pulse' : ''}`}
                >
                  <div className="ug-chapter-header">
                    <div className="ug-chapter-badge">Chapter {group.chapterNumber}</div>
                    <h2>{group.title}</h2>
                    <p>{group.subtitle}</p>
                  </div>

                  {group.id === 'chapter-layout' && !normalizedQuery && (
                    <div className="ug-shortcuts-card">
                      <div className="ug-shortcuts-title">
                        <Keyboard size={14} color="#38bdf8" />
                        <span>Global Keyboard Shortcuts &amp; Control Jump Table</span>
                      </div>
                      <table className="ug-shortcuts-table">
                        <thead>
                          <tr>
                            <th>Shortcut</th>
                            <th>UX Control</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {KEYBOARD_SHORTCUTS.map((row) => (
                            <tr key={row.shortcut}>
                              <td>
                                <code className="ug-inline-code">{row.shortcut}</code>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="ug-inline-link"
                                  onClick={() => scrollToAnchor(row.targetId)}
                                >
                                  {row.controlName}
                                </button>
                              </td>
                              <td>{row.action}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <div className="ug-sections-stack">
                    {groupSections.map((sec) => {
                      const imgSrc = sec.screenshot ? GUIDE_IMAGE_URLS[sec.screenshot.key] : null
                      return (
                        <article
                          key={sec.id}
                          id={`ug-${sec.id}`}
                          className={`ug-control-card ${highlightedAnchorId === sec.id ? 'ug-pulse' : ''}`}
                        >
                          <div className="ug-control-header">
                            <div className="ug-control-title-row">
                              <span className="ug-section-pill">§{sec.sectionNumber}</span>
                              <h3>{sec.title}</h3>
                              <span className="ug-control-type-tag">{sec.controlType}</span>
                              {sec.shortcut && (
                                <code className="ug-shortcut-pill">{sec.shortcut}</code>
                              )}
                            </div>
                          </div>

                          <div
                            className={`ug-control-body ${imgSrc && sec.screenshot?.cropped ? 'with-side-img' : ''}`}
                          >
                            <div className="ug-control-prose">
                              {sec.description.map((para, idx) => (
                                <p key={idx}>{renderSegments(para, `${sec.id}-desc-${idx}`)}</p>
                              ))}

                              {sec.behaviors.length > 0 && (
                                <ul className="ug-behavior-list">
                                  {sec.behaviors.map((item, idx) => (
                                    <li key={idx}>
                                      {renderSegments(item, `${sec.id}-beh-${idx}`)}
                                    </li>
                                  ))}
                                </ul>
                              )}

                              {sec.related && sec.related.length > 0 && (
                                <div className="ug-related-row">
                                  <span className="ug-related-label">Related:</span>
                                  {sec.related.map((rel) => (
                                    <button
                                      key={rel.targetId}
                                      type="button"
                                      className="ug-related-pill"
                                      onClick={() => scrollToAnchor(rel.targetId)}
                                    >
                                      <LayoutGrid size={10} />
                                      <span>{rel.label}</span>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>

                            {imgSrc && sec.screenshot && (
                              <figure
                                className={`ug-screenshot-fig ${sec.screenshot.cropped ? 'cropped' : 'full'}`}
                              >
                                <button
                                  type="button"
                                  className="ug-screenshot-btn"
                                  onClick={() =>
                                    setLightboxImage({
                                      src: imgSrc,
                                      caption: sec.screenshot!.caption,
                                      alt: sec.screenshot!.alt
                                    })
                                  }
                                  title="Click to inspect full-size screenshot"
                                >
                                  <img src={imgSrc} alt={sec.screenshot.alt} />
                                  <span className="ug-zoom-badge">
                                    <ZoomIn size={11} /> Zoom
                                  </span>
                                </button>
                                <figcaption>{sec.screenshot.caption}</figcaption>
                              </figure>
                            )}
                          </div>
                        </article>
                      )
                    })}
                  </div>
                </section>
              )
            })}

            {/* Chapter 10 — Alphabetical Glossary (Hyperlinked Refs PRIOR to Definition) */}
            <section
              id="ug-chapter-glossary"
              className={`ug-chapter ${highlightedAnchorId === 'chapter-glossary' ? 'ug-pulse' : ''}`}
            >
              <div className="ug-chapter-header">
                <div className="ug-chapter-badge">Chapter 10</div>
                <h2>Glossary &amp; Cross-Reference Index</h2>
                <p>
                  Alphabetical terminology index. Each term lists hyperlinked section references
                  immediately next to the word being defined, prior to its definition.
                </p>
              </div>

              {glossaryLetters.length > 0 && (
                <div className="ug-glossary-alpha-bar">
                  {glossaryLetters.map(([letter, firstId]) => (
                    <button
                      key={letter}
                      type="button"
                      className="ug-alpha-btn"
                      onClick={() => scrollToAnchor(firstId)}
                    >
                      {letter}
                    </button>
                  ))}
                </div>
              )}

              <div className="ug-glossary-list">
                {filteredGlossary.map((entry) => (
                  <div
                    key={entry.id}
                    id={`ug-${entry.id}`}
                    className={`ug-glossary-entry ${highlightedAnchorId === entry.id ? 'ug-pulse' : ''}`}
                  >
                    <div className="ug-glossary-head">
                      <strong className="ug-glossary-term">{entry.term}</strong>
                      <span className="ug-glossary-refs">
                        {entry.references.map((ref, idx) => (
                          <React.Fragment key={`${entry.id}-ref-${ref.targetId}`}>
                            {idx > 0 && <span className="ug-ref-sep">·</span>}
                            <button
                              type="button"
                              className="ug-glossary-ref-link"
                              onClick={() => scrollToAnchor(ref.targetId)}
                              title={`Jump to ${ref.sectionNumber} ${ref.label}`}
                            >
                              [{ref.sectionNumber} {ref.label}]
                            </button>
                          </React.Fragment>
                        ))}
                      </span>
                      <span className="ug-glossary-dash">—</span>
                      <span className="ug-glossary-def">
                        {renderSegments(entry.definition, entry.id)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </main>
        </div>
      </div>

      {/* Screenshot Lightbox */}
      {lightboxImage && (
        <div
          className="ug-lightbox-backdrop"
          onClick={() => setLightboxImage(null)}
        >
          <div className="ug-lightbox-stage" onClick={(e) => e.stopPropagation()}>
            <div className="ug-lightbox-bar">
              <span>{lightboxImage.caption}</span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setLightboxImage(null)}
                title="Close zoomed screenshot (Esc)"
              >
                <X size={15} />
              </button>
            </div>
            <img src={lightboxImage.src} alt={lightboxImage.alt} />
          </div>
        </div>
      )}
    </div>
  )
}
