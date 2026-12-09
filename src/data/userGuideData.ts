export type GuideImageKey =
  | 'studio-overview.png'
  | 'titlebar-menus.png'
  | 'activity-bar.png'
  | 'ucs-full.png'
  | 'ucs-master-module.png'
  | 'ucs-audio-shuttle.png'
  | 'ucs-amber-lcd.png'
  | 'ucs-video-module.png'
  | 'ucs-preset-module.png'
  | 'tutorial-bar.png'
  | 'music-workspace.png'
  | 'music-id3-inspector.png'
  | 'video-workspace.png'
  | 'preset-workspace.png'
  | 'milklab-preset-ide.jpg'
  | 'setup-wizard.png'
  | 'preferences-modal.png'
  | 'output-log.png'
  | 'status-bar.png'

export type RichTextSegment =
  | { type: 'text'; text: string }
  | { type: 'bold'; text: string }
  | { type: 'code'; text: string }
  | { type: 'link'; label: string; targetId: string }

export const t = (text: string): RichTextSegment => ({ type: 'text', text })
export const b = (text: string): RichTextSegment => ({ type: 'bold', text })
export const code = (text: string): RichTextSegment => ({ type: 'code', text })
export const link = (label: string, targetId: string): RichTextSegment => ({
  type: 'link',
  label,
  targetId
})

export interface GuideScreenshot {
  key: GuideImageKey
  caption: string
  alt: string
  cropped?: boolean
}

export interface GuideControlSection {
  id: string
  groupId: string
  sectionNumber: string
  title: string
  controlType: string
  shortcut?: string
  tutorialIds: string[]
  tutorialSummary: string
  tutorialSteps: string[]
  screenshot?: GuideScreenshot
  description: RichTextSegment[][]
  behaviors: RichTextSegment[][]
  related?: Array<{ label: string; targetId: string }>
}

export interface GuideGroup {
  id: string
  chapterNumber: string
  title: string
  subtitle: string
  layoutZoneSummary: string
}

export interface GlossaryRef {
  sectionNumber: string
  label: string
  targetId: string
}

export interface GlossaryEntry {
  id: string
  term: string
  references: GlossaryRef[]
  definition: RichTextSegment[]
}

export interface KeyboardShortcutRow {
  shortcut: string
  controlName: string
  targetId: string
  action: string
}

export const KEYBOARD_SHORTCUTS: KeyboardShortcutRow[] = [
  {
    shortcut: 'F1',
    controlName: 'Help LED Toggle / Help Menu',
    targetId: 'ucs-master-help',
    action: 'Toggle the comprehensive in-app User Guide & Control Reference'
  },
  {
    shortcut: 'Ctrl+1',
    controlName: 'Audio Workspace Button',
    targetId: 'activity-audio',
    action: 'Switch to the Curationist Audio (MP3) curation workspace'
  },
  {
    shortcut: 'Ctrl+2',
    controlName: 'Video Workspace Button',
    targetId: 'activity-video',
    action: 'Switch to the Curationist Video (clip) curation workspace'
  },
  {
    shortcut: 'Ctrl+3',
    controlName: 'Visualizer Workspace Button',
    targetId: 'activity-presets',
    action: 'Switch to the Curationist Visualizer (.milk preset) workspace'
  },
  {
    shortcut: 'Ctrl+N',
    controlName: 'milkLab New Preset',
    targetId: 'milklab-ide',
    action: 'Create a new MilkDrop (.milk) preset in the bundled milkLab Preset IDE'
  },
  {
    shortcut: 'Ctrl+E',
    controlName: 'milkLab Edit Preset',
    targetId: 'milklab-ide',
    action: 'Edit the currently selected .milk preset in milkLab Preset IDE'
  },
  {
    shortcut: 'Ctrl+,',
    controlName: 'Preferences Gear',
    targetId: 'preferences-modal',
    action: 'Open Preferences (OBS WebSocket, Plugin Install, Managed Storage & File Paths)'
  },
  {
    shortcut: 'Ctrl+` / Ctrl+J',
    controlName: 'Output & Activity Log Toggle',
    targetId: 'output-log-panel',
    action: 'Show or hide the Output & Activity Log diagnostic drawer'
  },
  {
    shortcut: 'Esc',
    controlName: 'Performance Mode Exit',
    targetId: 'ucs-master-perf',
    action: 'Exit fullscreen Performance Mode (or close an open modal/lightbox)'
  }
]

export const USER_GUIDE_GROUPS: GuideGroup[] = [
  {
    id: 'chapter-layout',
    chapterNumber: '1',
    title: 'Layout Familiarity & Quick Navigation',
    subtitle: 'Visual orientation across Curationist Studio’s five persistent desktop zones.',
    layoutZoneSummary: 'Full studio shell, docked panels, and persistent broadcast deck'
  },
  {
    id: 'chapter-titlebar',
    chapterNumber: '2',
    title: 'Title Bar & Application Menus',
    subtitle: 'Global commands, draft status badge, workspace menu shortcuts, and window controls.',
    layoutZoneSummary: 'Top 32px window bar'
  },
  {
    id: 'chapter-activitybar',
    chapterNumber: '3',
    title: 'Activity Bar Controls',
    subtitle: 'Left-edge rail for switching curation workspaces and opening Preferences.',
    layoutZoneSummary: 'Far-left vertical 48px rail'
  },
  {
    id: 'chapter-ucs',
    chapterNumber: '4',
    title: 'Universal Control Surface (UCS)',
    subtitle: 'Always-on modular broadcast deck: Master commands, Shuttles, Amber LCD, Performance Mode & Popout.',
    layoutZoneSummary: 'Persistent lower deck above the Status Bar'
  },
  {
    id: 'chapter-tutorial',
    chapterNumber: '5',
    title: 'Interactive Hover Tutorial Bar',
    subtitle: 'Learn-by-doing lower deck row triggered on 2-second hover dwell over any control.',
    layoutZoneSummary: 'Contextual row directly above the UCS when Tutorial Mode is armed'
  },
  {
    id: 'chapter-audio',
    chapterNumber: '6',
    title: 'Audio Workspace Controls (Ctrl+1)',
    subtitle: 'MP3/Audio libraries, folder-tree filtering, virtualized table, multi-playlist staging, and ID3/Cover Art editor.',
    layoutZoneSummary: 'Main workbench when Audio mode is active'
  },
  {
    id: 'chapter-video',
    chapterNumber: '7',
    title: 'Video Workspace Controls (Ctrl+2)',
    subtitle: 'Zero-copy video clip libraries, playlists, local/OBS preview shuttle, and active OBS video queue.',
    layoutZoneSummary: 'Main workbench when Video mode is active'
  },
  {
    id: 'chapter-visualizer',
    chapterNumber: '8',
    title: 'Visualizer Workspace & milkLab IDE Controls (Ctrl+3)',
    subtitle: 'MilkDrop .milk preset libraries, validator & shader inspector, native projectM preview, and milkLab IDE.',
    layoutZoneSummary: 'Main workbench when Visualizer mode is active (plus standalone milkLab window)'
  },
  {
    id: 'chapter-modals',
    chapterNumber: '9',
    title: 'Setup Wizard, Preferences, OBS Source Modals, Log & Status Bar',
    subtitle: 'OBS plugin deployment, WebSocket connection, per-source shader/crossfade modals, diagnostics, and telemetry bar.',
    layoutZoneSummary: 'Modal dialogs, collapsible diagnostic drawer, and bottom 24px Status Bar'
  }
]

export const USER_GUIDE_SECTIONS: GuideControlSection[] = [
  // =========================================================================
  // CHAPTER 1 — LAYOUT FAMILIARITY
  // =========================================================================
  {
    id: 'layout-overview',
    groupId: 'chapter-layout',
    sectionNumber: '1.1',
    title: 'Studio Shell Architecture & Zone Map',
    controlType: 'Workspace Layout',
    tutorialIds: ['layout-workbench'],
    tutorialSummary:
      'Curationist uses a 5-zone VS Code-style shell: Title Bar (top), Activity Bar (left), Dockable Workbench (center), Universal Control Surface (lower deck), and Status Bar (bottom).',
    tutorialSteps: [
      'Use the Activity Bar on the far left (Ctrl+1/2/3) to switch between Audio, Video, and Visualizer curation.',
      'Drag any dockable panel header between Left/Right columns or use View -> Reset Dockable Panel Layout.',
      'Keep the bottom Universal Control Surface (UCS) visible across every workspace for uninterrupted live OBS control.'
    ],
    screenshot: {
      key: 'studio-overview.png',
      caption: 'Full Curationist Studio layout showing Title Bar, Activity Bar, Dockable Audio Workbench, Universal Control Surface, and Status Bar.',
      alt: 'Full Curationist desktop application window layout',
      cropped: false
    },
    description: [
      [
        t('Curationist is structured like an engineering IDE so thousands of tracks, video clips, and '),
        link('MilkDrop (.milk) presets', 'gloss-milkdrop'),
        t(' remain scannable without modal clutter. Every screen keeps five structural zones anchored in place:')
      ]
    ],
    behaviors: [
      [
        b('1. Title Bar (Top): '),
        t('Contains the '),
        link('File, View, and Help menus', 'titlebar-menus'),
        t(', active workspace title, '),
        link('Unpublished Draft badge', 'titlebar-draft-badge'),
        t(', and native window buttons.')
      ],
      [
        b('2. Activity Bar (Far Left): '),
        t('Switches instantly between '),
        link('Audio (Ctrl+1)', 'activity-audio'),
        t(', '),
        link('Video (Ctrl+2)', 'activity-video'),
        t(', and '),
        link('Visualizer (Ctrl+3)', 'activity-presets'),
        t(', plus '),
        link('Preferences (Ctrl+,)', 'activity-preferences'),
        t('.')
      ],
      [
        b('3. Dockable Workbench (Center): '),
        t('Split into left/right '),
        link('Dockable Sections', 'gloss-dockable-section'),
        t(' and a central virtualized media table with resizable/reorderable columns.')
      ],
      [
        b('4. Universal Control Surface (Lower Deck): '),
        t('Always-on live broadcast deck combining the '),
        link('Master Module', 'ucs-master-module'),
        t(', '),
        link('Audio Shuttle', 'ucs-audio-shuttle'),
        t(', '),
        link('Amber LCD Summary', 'ucs-amber-lcd'),
        t(', '),
        link('Video Preview', 'ucs-video-module'),
        t(', and '),
        link('Visualizer Preview', 'ucs-preset-module'),
        t('. When Tutorial Mode is armed, the '),
        link('Interactive Hover Tutorial Bar', 'tutorial-bar-overview'),
        t(' rises directly above this deck.')
      ],
      [
        b('5. Status Bar (Bottom Edge): '),
        t('Displays SQLite database health, library totals, latest activity message, '),
        link('Output Log toggle', 'status-bar'),
        t(', and one-click '),
        link('Publish', 'gloss-publish'),
        t(' status.')
      ]
    ],
    related: [
      { label: 'Title Bar Menus', targetId: 'titlebar-menus' },
      { label: 'Universal Control Surface', targetId: 'ucs-master-module' },
      { label: 'Tutorial Bar', targetId: 'tutorial-bar-overview' }
    ]
  },

  // =========================================================================
  // CHAPTER 2 — TITLE BAR & MENUS
  // =========================================================================
  {
    id: 'titlebar-menus',
    groupId: 'chapter-titlebar',
    sectionNumber: '2.1',
    title: 'Menu Bar (File, View, Help)',
    controlType: 'Top Menu Bar',
    tutorialIds: ['titlebar-menubar', 'titlebar-file-menu', 'titlebar-view-menu', 'titlebar-help-menu'],
    tutorialSummary:
      'Access milkLab preset creation, Preferences, OBS Setup Wizard, workspace switching, dockable panel visibility/reset, Output Log, and User Guide / Tutorial controls.',
    tutorialSteps: [
      'File menu hosts milkLab Preset IDE launch (Ctrl+N / Ctrl+E), Preferences (Ctrl+,), OBS Setup Wizard, and Publish shortcuts.',
      'View menu switches workspaces, toggles individual dockable panels, or resets the entire layout.',
      'Help menu mirrors the Row-1 Help (F1) and Tutorial LED buttons.'
    ],
    screenshot: {
      key: 'titlebar-menus.png',
      caption: 'Cropped Title Bar showing brand badge, File / View / Help menus, active workspace indicator, draft badge, and window controls.',
      alt: 'Curationist Title Bar cropped view',
      cropped: true
    },
    description: [
      [
        t('The frameless 32px '),
        b('Title Bar'),
        t(' acts as both window drag region and global command bar.')
      ]
    ],
    behaviors: [
      [
        b('File Menu: '),
        t('Launch '),
        link('milkLab Preset IDE', 'milklab-ide'),
        t(' ('),
        code('Ctrl+N'),
        t(' New / '),
        code('Ctrl+E'),
        t(' Edit), open '),
        link('Preferences', 'preferences-modal'),
        t(' ('),
        code('Ctrl+,'),
        t('), reopen the '),
        link('OBS Setup & Connection Wizard', 'setup-wizard'),
        t(', or trigger '),
        link('Publish', 'gloss-publish'),
        t(' actions.')
      ],
      [
        b('View Menu: '),
        t('Switch workspaces ('),
        code('Ctrl+1/2/3'),
        t('), show/hide individual '),
        link('Dockable Sections', 'gloss-dockable-section'),
        t(', click '),
        b('Show All Panels'),
        t(', toggle the '),
        link('Output & Activity Log', 'output-log-panel'),
        t(' ('),
        code('Ctrl+`'),
        t('), open the raw '),
        code('.log'),
        t(' file on disk, or run '),
        b('Reset Dockable Panel Layout'),
        t(' (also resets UCS module order & height).')
      ],
      [
        b('Help Menu: '),
        t('Opens the '),
        link('Comprehensive User Guide', 'ucs-master-help'),
        t(' ('),
        code('F1'),
        t(') or toggles the '),
        link('Interactive Hover Tutorial Bar', 'ucs-master-tutorial'),
        t('.')
      ]
    ]
  },
  {
    id: 'titlebar-draft-badge',
    groupId: 'chapter-titlebar',
    sectionNumber: '2.2',
    title: 'Unpublished Draft Badge & Window Controls',
    controlType: 'Status Pill & Window Buttons',
    tutorialIds: ['titlebar-draft-badge', 'titlebar-window-controls'],
    tutorialSummary:
      'Amber "Unpublished Draft Changes" pill alerts you when local SQLite edits have not yet been published to OBS / JSON / .dat files.',
    tutorialSteps: [
      'When visible, click the Publish button in your active workspace or Status Bar to sync live OBS queues.',
      'Drag anywhere along the empty center strip of the Title Bar to move the window; use Minimize / Maximize / Close on the right.'
    ],
    description: [
      [
        t('Curationist saves edits to its local '),
        link('SQLite', 'gloss-sqlite'),
        t(' database immediately while keeping your live '),
        link('OBS Studio', 'gloss-obs-studio'),
        t(' broadcast isolated until you explicitly '),
        link('Publish', 'gloss-publish'),
        t('.')
      ]
    ],
    behaviors: [
      [
        b('Draft Safety: '),
        t('Whenever Audio or Preset playlist/library changes differ from the last published snapshot, '),
        code('Unpublished Draft Changes'),
        t(' appears in the Title Bar and the '),
        link('Status Bar', 'status-bar'),
        t(' highlights amber.')
      ]
    ]
  },

  // =========================================================================
  // CHAPTER 3 — ACTIVITY BAR
  // =========================================================================
  {
    id: 'activity-audio',
    groupId: 'chapter-activitybar',
    sectionNumber: '3.1',
    title: 'Audio Workspace Selector (Disc Icon)',
    controlType: 'Activity Bar Button',
    shortcut: 'Ctrl+1',
    tutorialIds: ['activity-audio'],
    tutorialSummary:
      'Opens the Curationist Audio workspace for managing MP3/FLAC/WAV libraries, folder trees, ID3/POPM tags, and nowPlaylisting playlists.',
    tutorialSteps: [
      'Click the top Disc icon or press Ctrl+1 from anywhere in the app.',
      'A glowing dot on the corner of the icon indicates unpublished Audio draft changes.'
    ],
    screenshot: {
      key: 'activity-bar.png',
      caption: 'Cropped Activity Bar showing Audio (Ctrl+1), Video (Ctrl+2), Visualizer (Ctrl+3), and Preferences (Ctrl+,).',
      alt: 'Curationist Activity Bar cropped screenshot',
      cropped: true
    },
    description: [
      [
        t('Switches the central workbench to '),
        link('Audio Workspace Controls', 'music-libraries'),
        t(' while keeping the '),
        link('Universal Control Surface', 'ucs-master-module'),
        t(' untouched below.')
      ]
    ],
    behaviors: [
      [
        b('Draft Dot: '),
        t('An amber/cyan badge dot appears when Audio playlists or '),
        code('saved-playlists.json'),
        t(' state have unpublished changes.')
      ]
    ]
  },
  {
    id: 'activity-video',
    groupId: 'chapter-activitybar',
    sectionNumber: '3.2',
    title: 'Video Workspace Selector (Film Icon)',
    controlType: 'Activity Bar Button',
    shortcut: 'Ctrl+2',
    tutorialIds: ['activity-video'],
    tutorialSummary:
      'Opens the Curationist Video workspace for zero-copy MP4/MKV/WEBM/MOV clip libraries, playlists, and GPU cross-dissolve queues.',
    tutorialSteps: [
      'Click the Film icon or press Ctrl+2.',
      'Use Video Workspace to stage background loops and sync them with Advance on Song Change.'
    ],
    description: [
      [
        t('Switches the central workbench to '),
        link('Video Workspace Controls', 'video-libraries'),
        t('.')
      ]
    ],
    behaviors: [
      [
        b('Draft Dot: '),
        t('Indicates video playlist modifications waiting to be published to '),
        code('Curationist Video'),
        t(' in OBS.')
      ]
    ]
  },
  {
    id: 'activity-presets',
    groupId: 'chapter-activitybar',
    sectionNumber: '3.3',
    title: 'Visualizer Workspace Selector (Sparkles Icon)',
    controlType: 'Activity Bar Button',
    shortcut: 'Ctrl+3',
    tutorialIds: ['activity-presets'],
    tutorialSummary:
      'Opens the Curationist Visualizer workspace for MilkDrop .milk presets, projectM v4 auto-repair, live shader inspection, and milkLab IDE.',
    tutorialSteps: [
      'Click the Sparkles icon or press Ctrl+3.',
      'Automatically validates imported .milk shaders and pairs with milkLab (Ctrl+N / Ctrl+E).'
    ],
    description: [
      [
        t('Switches the central workbench to '),
        link('Visualizer Workspace Controls', 'preset-libraries'),
        t('.')
      ]
    ],
    behaviors: [
      [
        b('Draft Dot: '),
        t('Indicates preset library or '),
        code('playlist.dat'),
        t(' edits pending publish to '),
        code('obSpiltMilk'),
        t(' / '),
        code('Curationist Visualizer'),
        t('.')
      ]
    ]
  },
  {
    id: 'activity-preferences',
    groupId: 'chapter-activitybar',
    sectionNumber: '3.4',
    title: 'Preferences Launcher (Gear Icon)',
    controlType: 'Activity Bar Button',
    shortcut: 'Ctrl+,',
    tutorialIds: ['activity-preferences'],
    tutorialSummary:
      'Opens Preferences to configure OBS WebSocket URL/password, install/update the native OBS plugin, and choose Managed Storage folders.',
    tutorialSteps: [
      'Click the bottom Gear icon or press Ctrl+, anytime.',
      'Inspect or override Managed Storage paths for Audio, Video, and Presets.'
    ],
    description: [
      [
        t('Direct shortcut at the bottom of the Activity Bar to '),
        link('Preferences Modal', 'preferences-modal'),
        t('.')
      ]
    ],
    behaviors: [
      [
        b('Live Reload: '),
        t('Saving Preferences immediately refreshes Audio, Video, and Preset workspace states.')
      ]
    ]
  },

  // =========================================================================
  // CHAPTER 4 — UNIVERSAL CONTROL SURFACE (UCS)
  // =========================================================================
  {
    id: 'ucs-deck-layout',
    groupId: 'chapter-ucs',
    sectionNumber: '4.1',
    title: 'UCS Modular Deck, Top-Edge Resize & Module Reordering',
    controlType: 'Persistent Transport Deck',
    tutorialIds: ['ucs-resize-handle', 'ucs-drag-handle'],
    tutorialSummary:
      'The Universal Control Surface hosts a fixed far-left layout strip (Performance Mode & Detach) plus 5 color-coded drag-reorderable modules (MASTER sea-green, AUDIO blue, ROUTINE orange, VIDEO terminal green, VISUALS purple) and a top resize border.',
    tutorialSteps: [
      'Drag the top border of the UCS up or down (82px–168px) to resize Video & Visuals previews while Master and Audio stay vertically centered at consistent control scale; double-click to reset.',
      'Grab the color-coded -90° ALL-CAPS drag grip on the left edge of any module ("MASTER", "AUDIO", "ROUTINE", "VIDEO", or "VISUALS") to reorder modules horizontally.',
      'Master and Audio widths remain consistent as UCS height changes while the Routine Amber LCD smoothly absorbs remaining horizontal space.'
    ],
    screenshot: {
      key: 'ucs-full.png',
      caption: 'Full Universal Control Surface showing the fixed layout strip, Master Module, Audio Shuttle, Routine Amber LCD Summary, Video Preview, and Visuals Preview.',
      alt: 'Full Universal Control Surface horizontal deck',
      cropped: true
    },
    description: [
      [
        t('The '),
        link('Universal Control Surface (UCS)', 'gloss-ucs'),
        t(' stays docked across all three workspaces so you never lose live '),
        link('OBS WebSocket', 'gloss-obs-websocket'),
        t(' command while curating.')
      ]
    ],
    behaviors: [
      [
        b('Vertical & Proportional Scaling: '),
        t('Dragging the top 5px resize bar adjusts '),
        code('--ucs-height'),
        t(' between '),
        code('82px'),
        t(' and '),
        code('168px'),
        t(' (persisted in '),
        code('localStorage'),
        t('). The Master module, Video preview, and Visuals preview scale proportionally in both width and height. Double-click to snap back to '),
        code('90px'),
        t('.')
      ],
      [
        b('Labeled Drag Reordering: '),
        t('Every draggable module carries a -90° bottom-up label inside its left drag grip ('),
        code('Master'),
        t(', '),
        code('Audio'),
        t(', '),
        code('Routine'),
        t(', '),
        code('Video'),
        t(', and '),
        code('Visuals'),
        t('). Reset order anytime from '),
        code('View → Reset Dockable Panel Layout'),
        t('.')
      ]
    ]
  },
  {
    id: 'ucs-master-module',
    groupId: 'chapter-ucs',
    sectionNumber: '4.2',
    title: 'Master LIVE Toggle (3-Position Vertical Switch)',
    controlType: '3-Position Industrial Switch',
    tutorialIds: ['ucs-master-ob-toggle', 'ucs-master-module'],
    tutorialSummary:
      'Borderless vertical 3-position Master LIVE switch whose thumb embeds 3 individual round channel LEDs (Audio, Video, Visuals), paired parallel to 3 borderless glowing macro icons.',
    tutorialSteps: [
      'Lever Down (All 3 LEDs dimmed, Grey LIVE): All 3 channels are in Local Audition mode (safe offline preview).',
      'Lever Center (1–2 LEDs glowing Amber): Mixed state — the 3 LEDs show at a glance exactly which channels (Audio, Video, Visuals) are ON vs OFF.',
      'Lever Up (All 3 LEDs glowing Sea-Green when OBS connected, Amber on standby): All 3 channels broadcast live to OBS.',
      'Click the 3-LED thumb or LIVE label to flip all 3 channels ON/OFF, or click top (ON) / bottom (OFF) on the track.'
    ],
    screenshot: {
      key: 'ucs-master-module.png',
      caption: 'UCS Master Module: Vertical Master LIVE switch (with embedded glowing LIVE header) parallel to the 3 vertically stacked macro LED buttons (Play All, Fade-In, Fade-Out).',
      alt: 'UCS Master Module showing vertical Master LIVE toggle and parallel stacked macro buttons',
      cropped: true
    },
    description: [
      [
        t('Located inside the '),
        b('Master'),
        t(' module alongside the 3 vertically stacked macro buttons, this 3-position vertical '),
        link('Master LIVE Toggle', 'gloss-master-ob-toggle'),
        t(' coordinates all three '),
        link('LIVE', 'gloss-ob-mode'),
        t(' channel toggles simultaneously and scales proportionally in width and height when resizing the UCS.')
      ]
    ],
    behaviors: [
      [
        b('Lever-Click, Header-Click & Track-Click: '),
        t('Click the '),
        code('LIVE'),
        t(' header or metallic lever ('),
        code('.master-ob-lever'),
        t(') to flip between ALL ON and ALL OFF; click the upper half of the track for ON or the lower half for OFF; or use keyboard arrows / Space / Enter when focused.')
      ],
      [
        b('Glowing LIVE State Relay: '),
        t('The embedded '),
        code('LIVE'),
        t(' label mirrors the switch state: muted grey (ALL OFF), glowing Amber (MIXED or standby), or glowing Emerald-Teal (ALL ON & OBS WebSocket connected). Hovering shows exact per-channel status in the tooltip.')
      ]
    ]
  },
  {
    id: 'ucs-master-help',
    groupId: 'chapter-ucs',
    sectionNumber: '4.3',
    title: 'Help LED Toggle (Title Bar User Guide & Portable HTML Download)',
    controlType: 'Title Bar LED Icon Toggle',
    shortcut: 'F1',
    tutorialIds: ['ucs-master-help'],
    tutorialSummary:
      'Right-aligned Sky-Blue LED button in the Title Bar (just left of Minimize). Opens the User Guide with ToC, screenshots, hyperlinked Glossary, and a Download HTML export button.',
    tutorialSteps: [
      'Click the Question-Circle LED button in the Title Bar (or press F1) to open the User Guide modal.',
      'Click "Download HTML" inside the User Guide header to save a self-contained portable HTML copy with embedded styles, working hyperlinks, and base64 images for offline reading or website publishing.',
      'LED glows Sky-Blue while the User Guide is open; click again or press Esc/F1 to close.'
    ],
    description: [
      [
        t('Right-aligned in the application '),
        link('Title Bar', 'titlebar-menus'),
        t(' just inside the Minimize button, the '),
        b('Help LED Toggle'),
        t(' opens Curationist’s in-app documentation and its one-click standalone HTML exporter.')
      ]
    ],
    behaviors: [
      [
        b('Active State: '),
        t('Illuminates Sky-Blue ('),
        code('#38bdf8'),
        t(') whenever the '),
        link('User Guide', 'layout-overview'),
        t(' viewer is open.')
      ],
      [
        b('Portable Standalone HTML Export: '),
        t('Use the '),
        b('Download HTML'),
        t(' button inside the guide header to export a single self-contained '),
        code('.html'),
        t(' file with inline CSS, interactive search, clickable '),
        code('#anchor'),
        t(' hyperlinks, and base64-encoded screenshots.')
      ]
    ]
  },
  {
    id: 'ucs-master-tutorial',
    groupId: 'chapter-ucs',
    sectionNumber: '4.4',
    title: 'Tutorial LED Toggle (Title Bar Interactive Hover Mode)',
    controlType: 'Title Bar LED Icon Toggle',
    tutorialIds: ['ucs-master-tutorial'],
    tutorialSummary:
      'Right-aligned Amethyst-Violet LED button in the Title Bar (next to Help & Minimize). Arms learn-by-doing mode so hovering any control for 2 seconds reveals the Tutorial Bar directly above the UCS.',
    tutorialSteps: [
      'Click the Graduation-Cap LED button in the Title Bar to arm Interactive Hover Tutorial Mode (LED glows Amethyst-Violet).',
      'Hover over any button, toggle, panel, or table for 2 seconds to reveal its walkthrough in the Tutorial Bar above the UCS.',
      'Click the Tutorial LED button again—or click the discrete × Close button on the Tutorial Bar—to turn Tutorial Mode off.'
    ],
    description: [
      [
        t('Sitting right-aligned in the '),
        link('Title Bar', 'titlebar-menus'),
        t(' immediately to the left of the Minimize button, the '),
        b('Tutorial LED Toggle'),
        t(' activates Curationist’s '),
        link('Interactive Hover Tutorial Bar', 'tutorial-bar-overview'),
        t(' for zero-interruption learn-by-doing guidance.')
      ]
    ],
    behaviors: [
      [
        b('Synchronized Dismissal: '),
        t('Clicking the discrete '),
        code('×'),
        t(' Close/Hide button inside the '),
        link('Tutorial Bar', 'tutorial-bar-overview'),
        t(' turns this LED off immediately.')
      ]
    ]
  },
  {
    id: 'ucs-master-play-all',
    groupId: 'chapter-ucs',
    sectionNumber: '4.5',
    title: 'Play All LED Button',
    controlType: 'LED Macro Button',
    tutorialIds: ['ucs-master-play-all'],
    tutorialSummary:
      'Flips the Master LIVE Toggle ON and immediately starts playback across Curationist Audio, Video, and Visualizer in OBS.',
    tutorialSteps: [
      'Click once to arm all 3 LIVE channels and begin synchronized playback in OBS.',
      'The Emerald-Teal LED lights up whenever all 3 OBS sources are armed and actively playing.'
    ],
    description: [
      [
        t('Top button of the 3-button vertical macro column inside the '),
        link('Master Module', 'ucs-master-module'),
        t('. Ideal for hard-starting a stream scene cleanly.')
      ]
    ],
    behaviors: [
      [
        b('Auto-Arm: '),
        t('If any channel’s '),
        link('LIVE', 'gloss-ob-mode'),
        t(' toggle is OFF, '),
        b('Play All'),
        t(' automatically enables all three before issuing the OBS '),
        code('play_all'),
        t(' transport command.')
      ]
    ]
  },
  {
    id: 'ucs-master-fade-in',
    groupId: 'chapter-ucs',
    sectionNumber: '4.6',
    title: 'Fade-In Play All LED Button (6s Sequenced)',
    controlType: 'LED Macro Button',
    tutorialIds: ['ucs-master-fade-in'],
    tutorialSummary:
      'Executes a choreographed 6-second broadcast entrance: Video fades in over 3s, Audio joins at 1.5s with a 1.5s fade-in (completing together at 3s), then Visualizer fades in over 3s.',
    tutorialSteps: [
      'Click to arm all 3 LIVE channels and trigger the 6-second sequenced entrance.',
      'The Cyan LED pulses while the fade-in sequence is executing.'
    ],
    description: [
      [
        t('Middle button of the vertical macro column. Produces a polished broadcast intro across all three '),
        link('OBS Studio', 'gloss-obs-studio'),
        t(' layers without manual fader riding.')
      ]
    ],
    behaviors: [
      [
        b('Choreography: '),
        code('0.0s–3.0s'),
        t(' Video fades in → '),
        code('1.5s–3.0s'),
        t(' Audio fades in (finishing simultaneously at '),
        code('3.0s'),
        t(') → '),
        code('3.0s–6.0s'),
        t(' MilkDrop Visualizer fades in.')
      ]
    ]
  },
  {
    id: 'ucs-master-fade-out',
    groupId: 'chapter-ucs',
    sectionNumber: '4.7',
    title: 'Fade-Out Stop All LED Button (Stage / Long-Press)',
    controlType: 'Dual-Action LED Macro Button',
    tutorialIds: ['ucs-master-fade-out'],
    tutorialSummary:
      'Single-click STAGES fade-out (Amber pulsing LED) and pauses Audio auto-advance so crossfades cannot start the next track early. Long-press (0.5s) fades out and stops all 3 OBS plugins immediately (Ruby Crimson LED).',
    tutorialSteps: [
      'Single-click: Arms Amber STAGED mode — temporarily pauses Audio auto-advance so crossfade overlap never starts the next song early, then fires the 6s sequenced fade-out at 6.0s remaining.',
      'Click again while Amber: Cancels staged fade-out and immediately restores Audio auto-advance so playback continues normally.',
      'Long-click (hold ≥ 0.52s) — or single-click when ≤ 6.0s remain: Immediately triggers the 6s sequenced fade-out (Crimson pulsing LED) and re-enables auto-advance once stopped.'
    ],
    description: [
      [
        t('Bottom button of the vertical macro column. Designed for musical endings so you never cut a track mid-phrase or accidentally crossfade into the next song at the end of a set.')
      ]
    ],
    behaviors: [
      [
        b('Sequenced Exit (6s) & Crossfade Protection: '),
        t('Audio '),
        code('autoAdvance'),
        t(' is temporarily suspended until audio stops (then automatically re-enabled for your next Play), preventing positive crossfades from triggering the next song or updating '),
        code('artist.txt'),
        t(' / '),
        code('track.txt'),
        t(' early. Visualizer fades out over '),
        code('3s'),
        t(', followed by Audio ('),
        code('1.5s'),
        t(') and Video ('),
        code('3s'),
        t(') fading out cleanly to stop.')
      ],
      [
        b('Safety Cancel: '),
        t('While pulsing '),
        b('Amber'),
        t(', clicking once disarms the staged exit, restores '),
        code('autoAdvance'),
        t(', and logs confirmation to the '),
        link('Status Bar', 'status-bar'),
        t('.')
      ]
    ]
  },
  {
    id: 'ucs-master-perf',
    groupId: 'chapter-ucs',
    sectionNumber: '4.8',
    title: 'Performance Mode & Detach/Popout Strip (UCS Layout Controls)',
    controlType: 'Non-Draggable UCS Layout Strip',
    shortcut: 'Esc (exits Performance Mode)',
    tutorialIds: ['ucs-master-perf', 'ucs-master-detach', 'ucs-layout-controls'],
    tutorialSummary:
      'Fixed non-draggable strip to the far left of all UCS modules: MonitorPlay opens fullscreen Performance Mode with dual large Video + Visualizer displays; Popout detaches the entire UCS into a floating window.',
    tutorialSteps: [
      'Click the green Monitor button to launch fullscreen Performance Mode (press Esc or Exit Performance Mode to return).',
      'Click the Popout icon to float the entire UCS onto a second display without interrupting local or OBS playback.'
    ],
    description: [
      [
        t('Anchored outside the draggable module track on the far left of the UCS (since these controls apply to the UCS layout itself), this strip provides instant access to '),
        link('Performance Mode', 'gloss-performance-mode'),
        t(' and '),
        link('Detachable Popout', 'gloss-detachable-popout'),
        t(' layouts.')
      ]
    ],
    behaviors: [
      [
        b('Performance Mode: '),
        t('Expands Video and Visualizer monitors into a large 50/50 split above a dedicated Master + Audio + Amber LCD bottom deck, with an OS Fullscreen button inside the top bar.')
      ],
      [
        b('Zero-Drop Detach: '),
        t('The underlying '),
        code('<audio>'),
        t(' element stays mounted in the main window while '),
        link('DetachablePortal', 'gloss-detachable-popout'),
        t(' renders the floating deck—so local preview playback never glitches when popping out or re-docking.')
      ]
    ]
  },
  {
    id: 'ucs-audio-shuttle',
    groupId: 'chapter-ucs',
    sectionNumber: '4.9',
    title: 'UCS Audio Shuttle & Source Settings',
    controlType: 'Audio Transport Module',
    tutorialIds: ['ucs-audio-shuttle'],
    tutorialSummary:
      'Displays cover art, clickable song title hyperlink (jumps to track in Library), LIVE LED + Sliders settings button, Prev/Play/Next, timeline scrub, and local preview volume.',
    tutorialSteps: [
      'Click the song title to jump directly to that track inside the Audio Library table.',
      'Click LIVE to switch between local preview and live OBS Curationist Audio WebSocket control (local preview mutes automatically when LIVE is ON).',
      'Click the Sliders button beside LIVE to edit Loop, Shuffle, Crossfade (-15s..+15s), and GPU cover-art shaders.'
    ],
    screenshot: {
      key: 'ucs-audio-shuttle.png',
      caption: 'Cropped UCS Audio Shuttle showing cover art, song hyperlink, LIVE LED + Sliders icon, transport buttons, scrub bar, and volume.',
      alt: 'Cropped UCS Audio Shuttle module',
      cropped: true
    },
    description: [
      [
        t('Dual-mode transport controlling either local auditioning or your live '),
        code('Curationist Audio'),
        t(' OBS source via '),
        link('LIVE Mode', 'gloss-ob-mode'),
        t('.')
      ]
    ],
    behaviors: [
      [
        b('Epoch-Guarded OBS Seek: '),
        t('Scrubbing in '),
        code('LIVE'),
        t(' mode binds the seek request to the active track’s '),
        code('playbackEpoch'),
        t(' and '),
        code('mediaId'),
        t(' so an automatic track boundary never applies a stale seek.')
      ],
      [
        b('Source Settings: '),
        t('Click the '),
        code('Sliders'),
        t(' icon to open '),
        link('Curationist Audio Source Settings', 'obs-source-modals'),
        t('.')
      ]
    ]
  },
  {
    id: 'ucs-amber-lcd',
    groupId: 'chapter-ucs',
    sectionNumber: '4.10',
    title: 'Amber LCD Summary Telemetry Module',
    controlType: 'Retro Backlit Telemetry Display',
    tutorialIds: ['ucs-amber-lcd'],
    tutorialSummary:
      '3-row backlit Amber LCD showing live Elapsed / Remaining clocks, current item, and queued Next item for Audio, Video, and Visualizer. Flashes a warning under 30s remaining.',
    tutorialSteps: [
      'Each row displays: Layer Icon -> Elapsed / -Remaining -> Current Item <- Next Queued Item.',
      'Remaining time flashes amber/red when an active item has fewer than 30 seconds left.',
      'Hover any row for a full tooltip showing exact Now and Next titles.'
    ],
    screenshot: {
      key: 'ucs-amber-lcd.png',
      caption: 'Cropped Amber LCD Summary Module showing Audio, Video, and Visualizer rows with clocks and Now <- Next slots.',
      alt: 'Cropped UCS Amber LCD Summary Module',
      cropped: true
    },
    description: [
      [
        t('Provides an at-a-glance broadcast status board modeled on studio rack LCDs, tracking both local preview and live '),
        link('OBS Studio', 'gloss-obs-studio'),
        t(' telemetry.')
      ]
    ],
    behaviors: [
      [
        b('Animated Transitions: '),
        t('When any layer advances to its next item, the current label slides out while the incoming item slides in smoothly.')
      ]
    ]
  },
  {
    id: 'ucs-video-module',
    groupId: 'chapter-ucs',
    sectionNumber: '4.11',
    title: 'UCS Video Preview Module',
    controlType: 'Video Monitor & Transport',
    tutorialIds: ['ucs-video-module'],
    tutorialSummary:
      'Live video monitor with LIVE LED toggle, OBS Video Source Settings (crossfade & Advance on Song Change), Prev/Play/Next, Maximize, and Popout.',
    tutorialSteps: [
      'Click LIVE to mirror your live OBS Curationist Video source and send transport commands.',
      'Click the Sliders icon to adjust Loop, Shuffle, Advance on Song Change, and -15s..+15s GPU Cross-Dissolve.',
      'Use Maximize or Popout (top-right) to inspect the video monitor large or on a second screen.'
    ],
    screenshot: {
      key: 'ucs-video-module.png',
      caption: 'Cropped UCS Video Preview Module showing monitor viewport, LIVE LED + Sliders, transport controls, and Maximize/Popout buttons.',
      alt: 'Cropped UCS Video Preview Module',
      cropped: true
    },
    description: [
      [
        t('Compact live monitor for '),
        code('Curationist Video'),
        t(' that scales proportionally as you resize the '),
        link('UCS', 'ucs-deck-layout'),
        t(' vertically.')
      ]
    ],
    behaviors: [
      [
        b('OBS Cursor Sync: '),
        t('When '),
        code('LIVE'),
        t(' is ON, the preview resolves the published asset and automatically keeps its playhead aligned with the live OBS source.')
      ]
    ]
  },
  {
    id: 'ucs-preset-module',
    groupId: 'chapter-ucs',
    sectionNumber: '4.12',
    title: 'UCS Visualizer Preview Module (projectM)',
    controlType: 'Live Shader Monitor & Transport',
    tutorialIds: ['ucs-preset-module'],
    tutorialSummary:
      'Streams real-time frames from Curationist’s native projectM-4.dll host, or mirrors your live OBS Curationist Visualizer source when LIVE is ON.',
    tutorialSteps: [
      'Click LIVE to control your live OBS Curationist Visualizer source directly.',
      'Click the Sliders icon to pick the OBS Visualization Audio Driver, resolution, FPS, Soft-Cut transition, and Advance on Song Change.',
      'Use Maximize or Popout to run a standalone visualizer monitor window.'
    ],
    screenshot: {
      key: 'ucs-preset-module.png',
      caption: 'Cropped UCS Visualizer Preview Module showing live projectM canvas, LIVE LED + Sliders, transport buttons, and Maximize/Popout.',
      alt: 'Cropped UCS Visualizer Preview Module',
      cropped: true
    },
    description: [
      [
        t('Renders real '),
        link('projectM', 'gloss-projectm'),
        t(' OpenGL/DirectX visualizer frames in-app over local WebSocket without touching OBS until '),
        link('LIVE', 'gloss-ob-mode'),
        t(' is enabled.')
      ]
    ],
    behaviors: [
      [
        b('Audio Driver Selection: '),
        t('Inside '),
        link('Visualizer Source Settings', 'obs-source-modals'),
        t(', point '),
        code('Curationist Visualizer'),
        t(' at '),
        code('Curationist Audio'),
        t(' or any OBS scene/mic audio source.')
      ]
    ]
  },

  // =========================================================================
  // CHAPTER 5 — INTERACTIVE HOVER TUTORIAL BAR
  // =========================================================================
  {
    id: 'tutorial-bar-overview',
    groupId: 'chapter-tutorial',
    sectionNumber: '5.1',
    title: 'Interactive Hover Tutorial Bar (2s Dwell & Close/Hide)',
    controlType: 'Contextual Learn-by-Doing Panel',
    tutorialIds: ['tutorial-bar'],
    tutorialSummary:
      'Appears directly above the UCS when you hover any supported control for 2 seconds in Tutorial Mode. Click "Full Guide" to jump to its reference, or × to hide & disarm Tutorial Mode.',
    tutorialSteps: [
      'Arm Tutorial Mode with the Graduation-Cap LED button in Master Row 1 (or Help -> Toggle Interactive Tutorial).',
      'Rest your pointer over any tagged control for ≥ 2.0 seconds; the Tutorial Bar slides open directly above the UCS.',
      'Move your cursor into the Tutorial Bar to keep it open while reading or clicking "Full Guide ->".',
      'Click the discrete × Close button on the right edge (or click the Tutorial LED button again) to dismiss Tutorial Mode.'
    ],
    screenshot: {
      key: 'tutorial-bar.png',
      caption: 'Interactive Hover Tutorial Bar appearing directly above the UCS with control identity, walkthrough steps, "Full Guide" button, and discrete × Close/Hide button.',
      alt: 'Interactive Hover Tutorial Bar above Universal Control Surface',
      cropped: true
    },
    description: [
      [
        t('Designed as the "learn-by-doing" counterpart to the scholarly '),
        link('Comprehensive User Guide', 'ucs-master-help'),
        t(', the '),
        b('Tutorial Bar'),
        t(' matches the '),
        link('UCS', 'ucs-deck-layout'),
        t(' aesthetic and sits directly above it without blocking your workspace.')
      ]
    ],
    behaviors: [
      [
        b('2-Second Dwell Trigger: '),
        t('Brief mouse-overs never flash or distract; resting for '),
        code('2000ms'),
        t(' over any control activates its card.')
      ],
      [
        b('Hover Retention & Auto-Hide: '),
        t('Moving your pointer onto the Tutorial Bar pauses the auto-hide timer ('),
        code('750ms'),
        t(') so you can read comfortably or open the '),
        b('Full Guide'),
        t(' to that exact control.')
      ],
      [
        b('Discrete Close / Hide (×): '),
        t('Clicking '),
        code('×'),
        t(' in the top-right of the Tutorial Bar collapses the bar and turns OFF the '),
        link('Tutorial LED Toggle', 'ucs-master-tutorial'),
        t('.')
      ]
    ]
  },

  // =========================================================================
  // CHAPTER 6 — AUDIO WORKSPACE CONTROLS (Ctrl+1)
  // =========================================================================
  {
    id: 'music-libraries',
    groupId: 'chapter-audio',
    sectionNumber: '6.1',
    title: 'MP3 Logical Libraries & Recursive Folder Tree Filter',
    controlType: 'Dockable Sidebar Panel',
    tutorialIds: ['music-libraries-panel', 'music-folder-tree'],
    tutorialSummary:
      'Create logical audio collections, toggle Copy-to-Managed Storage on import, and drill down by physical folder hierarchy with recursive track counts.',
    tutorialSteps: [
      'Click All Known MP3s (Aggregate) to browse every library at once, or click a specific Logical Library.',
      'Toggle "Copy to Managed Storage on Import" if you want imported files consolidated into your managed library folder.',
      'Expand the Folder Tree Filter below libraries to filter the center grid to any subfolder.'
    ],
    screenshot: {
      key: 'music-workspace.png',
      caption: 'Curationist Audio Workspace (Ctrl+1) showing Logical Libraries & Folder Tree (left), virtualized MP3 Table & Playlist Staging (center), and ID3 Inspector & Active OBS Playlist (right).',
      alt: 'Curationist Audio Workspace cropped view',
      cropped: true
    },
    description: [
      [
        t('Separates logical curation libraries from raw disk directories while giving you both views in one panel. See '),
        link('Managed Storage', 'gloss-managed-storage'),
        t(' and '),
        link('Folder Tree Filter', 'gloss-folder-tree'),
        t('.')
      ]
    ],
    behaviors: [
      [
        b('Aggregate vs. Library Scope: '),
        t('Tracks can belong to logical libraries without duplicating files on disk; deleting from a library keeps the file on disk unless you choose '),
        b('Delete from Disk'),
        t('.')
      ]
    ]
  },
  {
    id: 'music-table-toolbar',
    groupId: 'chapter-audio',
    sectionNumber: '6.2',
    title: 'Audio Library Grid, Search, Star Filter, Import & Bulk Actions',
    controlType: 'Virtualized Data Table & Toolbar',
    tutorialIds: ['music-table-toolbar', 'music-library-table'],
    tutorialSummary:
      'Search by title/artist/album/filename, filter by 1–5 star ratings, import MP3/FLAC/WAV files or folders, refresh tags, and drag or right-click tracks into playlists.',
    tutorialSteps: [
      'Drag column headers to reorder columns or drag column dividers to resize them.',
      'Double-click any row to audition immediately (or broadcast immediately if Audio LIVE is ON).',
      'Right-click selected rows for Play Now, Play Next, Append to OBS Queue, Add to Playlist, Consolidate to Managed Storage, or Delete.'
    ],
    description: [
      [
        t('Built on a virtualized table capable of scrolling thousands of tracks smoothly. Supports multi-select ('),
        code('Ctrl+Click'),
        t(' / '),
        code('Shift+Click'),
        t('), inline 5-star '),
        link('POPM', 'gloss-popm'),
        t(' rating cells, and drag-and-drop directly into '),
        link('Playlists', 'music-playlists'),
        t('.')
      ]
    ],
    behaviors: [
      [
        b('Column Customization: '),
        t('Column order and widths persist automatically per workspace.')
      ],
      [
        b('Queue Modes: '),
        b('Play Now'),
        t(' replaces and starts immediately; '),
        b('Play Next'),
        t(' inserts right after the active track; '),
        b('Append'),
        t(' adds to the end of the queue without interrupting playback.')
      ]
    ]
  },
  {
    id: 'music-playlists',
    groupId: 'chapter-audio',
    sectionNumber: '6.3',
    title: 'All Known Playlists & Multi-Playlist Staging',
    controlType: 'Playlist Manager & Staging Table',
    tutorialIds: ['music-playlists-panel', 'music-active-obs-panel'],
    tutorialSummary:
      'Create, duplicate, rename, reorder, export, and toggle which playlists are staged into saved-playlists.json and published to OBS Curationist Audio.',
    tutorialSteps: [
      'Check playlists to include them in the Active OBS Audio Playlist queue (ordered by Active Order).',
      'Drag items inside a playlist to reorder playback sequence, or edit Artist/Title/Show-Tags inline.',
      'Click Publish to atomically write saved-playlists.json and update OBS Curationist Audio.'
    ],
    description: [
      [
        t('Compatible with '),
        link('nowPlaylisting', 'gloss-nowplaylisting'),
        t(' '),
        code('saved-playlists.json'),
        t(' schemas alongside native '),
        code('Curationist Audio'),
        t(' queue publishing.')
      ]
    ],
    behaviors: [
      [
        b('Inline Show-Tags Toggle: '),
        t('Controls whether an item displays its artist/title text overlay inside OBS.')
      ]
    ]
  },
  {
    id: 'music-id3-inspector',
    groupId: 'chapter-audio',
    sectionNumber: '6.4',
    title: 'ID3 Tag, Cover Art & Lyrics Inspector',
    controlType: 'Metadata Editor Panel',
    tutorialIds: ['music-id3-inspector'],
    tutorialSummary:
      'Inspect and batch-edit Title, Artist, Album, Year, Genre, Track #, Comment, 5-star POPM ratings, embedded cover art, and unsynced/synced (.lrc / SYLT) lyrics.',
    tutorialSteps: [
      'Select one track—or multi-select tracks for batch editing—and modify any tag field.',
      'Click Choose Art to embed cover art or Reveal Art to inspect; click Edit Lyrics to paste .lrc or unsynced lyrics.',
      'Click Save Metadata to write changes to SQLite and optionally write tags directly into the MP3 files on disk.'
    ],
    screenshot: {
      key: 'music-id3-inspector.png',
      caption: 'Cropped ID3 Tag & Metadata Inspector showing Cover Art controls, file metrics, 5-star POPM rating, tag inputs, Lyrics editor, and Save Metadata.',
      alt: 'Cropped ID3 Tag and Cover Art Inspector panel',
      cropped: true
    },
    description: [
      [
        t('Full read/write '),
        link('ID3v2', 'gloss-id3'),
        t(' inspector supporting '),
        link('POPM', 'gloss-popm'),
        t(' ratings, embedded artwork (used by '),
        code('Curationist Audio'),
        t(' GPU shaders in OBS), and '),
        link('SYLT / LRC', 'gloss-sylt'),
        t(' lyrics.')
      ]
    ],
    behaviors: [
      [
        b('Batch Save: '),
        t('When multiple tracks are selected, only fields you intentionally modify are written across the batch.')
      ]
    ]
  },

  // =========================================================================
  // CHAPTER 7 — VIDEO WORKSPACE CONTROLS (Ctrl+2)
  // =========================================================================
  {
    id: 'video-libraries',
    groupId: 'chapter-video',
    sectionNumber: '7.1',
    title: 'Video Libraries, Clip Grid & Folder Tree',
    controlType: 'Video Curation Workspace',
    shortcut: 'Ctrl+2',
    tutorialIds: ['video-libraries-panel', 'video-table-toolbar'],
    tutorialSummary:
      'Organize MP4, MKV, WEBM, MOV, AVI, and M4V clips into logical libraries, filter by folder tree or 5-star rating, and stage playlists.',
    tutorialSteps: [
      'Import video clips or entire folders; optionally copy/consolidate them into Video Managed Storage.',
      'Double-click any clip to preview it in the Video Preview panel (or broadcast live if Video LIVE is ON).'
    ],
    screenshot: {
      key: 'video-workspace.png',
      caption: 'Curationist Video Workspace (Ctrl+2) showing Video Libraries, Video Clip Table, Preview & Shuttle panel, and Active OBS Video Playlist.',
      alt: 'Curationist Video Workspace cropped view',
      cropped: true
    },
    description: [
      [
        t('Mirrors the Audio Workspace ergonomics for zero-copy video loops played by '),
        code('Curationist Video'),
        t(' in OBS.')
      ]
    ],
    behaviors: [
      [
        b('Supported Formats: '),
        code('MP4'),
        t(', '),
        code('MKV'),
        t(', '),
        code('WEBM'),
        t(', '),
        code('MOV'),
        t(', '),
        code('AVI'),
        t(', and '),
        code('M4V'),
        t('.')
      ]
    ]
  },
  {
    id: 'video-preview-publish',
    groupId: 'chapter-video',
    sectionNumber: '7.2',
    title: 'Video Preview Shuttle & Active OBS Video Playlist',
    controlType: 'Workspace Preview & Publish Panel',
    tutorialIds: ['video-preview-panel', 'video-active-obs-panel'],
    tutorialSummary:
      'Scrub clips locally or live in OBS, manage Active OBS Video Playlist items, and click Publish Videos to push the queue atomically to Curationist Video.',
    tutorialSteps: [
      'Mark a Video Playlist as Active, reorder its clips by dragging, and click Publish Videos.',
      'Toggle LIVE in the Preview header (or UCS) to scrub and mirror your live OBS Curationist Video source.'
    ],
    description: [
      [
        t('Provides a large in-workspace monitor alongside the '),
        b('Active OBS Video Playlist'),
        t(' card so you always see what '),
        code('Curationist Video'),
        t(' currently holds in memory.')
      ]
    ],
    behaviors: [
      [
        b('Crossfade & Song Sync: '),
        t('Open the Video Source '),
        code('Sliders'),
        t(' button to configure '),
        link('Crossfade / Auto-Fade (-15s to +15s)', 'gloss-crossfade'),
        t(' and '),
        link('Advance on Song Change', 'gloss-advance-on-song-change'),
        t('.')
      ]
    ]
  },

  // =========================================================================
  // CHAPTER 8 — VISUALIZER WORKSPACE & MILKLAB IDE (Ctrl+3)
  // =========================================================================
  {
    id: 'preset-libraries',
    groupId: 'chapter-visualizer',
    sectionNumber: '8.1',
    title: 'Preset Libraries, .milk Validator & Shader Inspector',
    controlType: 'Preset Curation & Diagnostics',
    shortcut: 'Ctrl+3',
    tutorialIds: ['preset-libraries-panel', 'preset-table-toolbar', 'preset-inspector-panel'],
    tutorialSummary:
      'Import .milk shaders (or legacy obSpiltMilk library.json / playlist.dat), auto-repair projectM v4 syntax issues, and inspect per-frame/per-pixel HLSL/MilkDrop equations.',
    tutorialSteps: [
      'Import .milk files or folders; Curationist validates each shader for projectM v4 and applies safe auto-repairs.',
      'Select any preset to inspect its VALIDATED / REPAIRED badge, diagnostics, and full equation source in the Shader Inspector.'
    ],
    screenshot: {
      key: 'preset-workspace.png',
      caption: 'Curationist Visualizer Workspace (Ctrl+3) showing Preset Libraries, live projectM Preview, Validated Preset Table, Shader Inspector, and Active library.json / playlist.dat.',
      alt: 'Curationist Visualizer Workspace cropped view',
      cropped: true
    },
    description: [
      [
        t('Automatically inspects every '),
        code('.milk'),
        t(' preset against '),
        link('projectM', 'gloss-projectm'),
        t(' v4 compatibility rules, tagging repaired items with '),
        code('REPAIRED'),
        t(' and logging exact repairs.')
      ]
    ],
    behaviors: [
      [
        b('Legacy obSpiltMilk Bridge: '),
        t('Import and publish '),
        link('obSpiltMilk', 'gloss-obspiltmilk'),
        t(' '),
        code('library.json'),
        t(' and '),
        code('playlist.dat'),
        t(' files alongside native '),
        code('Curationist Visualizer'),
        t(' OBS queue sync.')
      ]
    ]
  },
  {
    id: 'preset-projectm-preview',
    groupId: 'chapter-visualizer',
    sectionNumber: '8.2',
    title: 'Embedded projectM Preview & Active Preset Playlist',
    controlType: 'Native GPU Preview & Queue Panel',
    tutorialIds: ['preset-projectm-panel', 'preset-active-obs-panel'],
    tutorialSummary:
      'Audition presets in real time via native projectM-4.dll, detach the preview window, or flip LIVE ON to mirror and step your live OBS Curationist Visualizer source.',
    tutorialSteps: [
      'Double-click a preset to load it into the native projectM preview (or directly into OBS when LIVE is ON).',
      'Click Publish Presets to update library.json, playlist.dat, and OBS Curationist Visualizer.'
    ],
    description: [
      [
        t('Pairs the native '),
        code('curationist-projectm.exe'),
        t(' renderer with '),
        b('Active library.json & playlist.dat'),
        t(' queue management.')
      ]
    ],
    behaviors: [
      [
        b('Broadcast Sync: '),
        t('Supports '),
        link('Advance on Song Change', 'gloss-advance-on-song-change'),
        t(', configurable Soft-Cut transitions (0–30,000 ms), and selectable OBS Audio Driver.')
      ]
    ]
  },
  {
    id: 'milklab-ide',
    groupId: 'chapter-visualizer',
    sectionNumber: '8.3',
    title: 'Bundled milkLab Preset IDE',
    controlType: 'Visual Node + Code Preset Studio',
    shortcut: 'Ctrl+N (New) / Ctrl+E (Edit)',
    tutorialIds: ['milklab-new-btn', 'milklab-edit-btn'],
    tutorialSummary:
      'Launch the bundled milkLab Preset IDE to author or remix .milk presets with a visual node workflow, live equation linting, live projectM preview, and two-way library sync.',
    tutorialSteps: [
      'Press Ctrl+N (or File -> New Preset in milkLab) to create a brand-new .milk preset.',
      'Select any preset and press Ctrl+E (or click Edit in milkLab) to open it in the visual node + source editor.',
      'Saving in milkLab automatically updates Curationist’s SQLite library and managed preset folder.'
    ],
    screenshot: {
      key: 'milklab-preset-ide.jpg',
      caption: 'Bundled milkLab Preset IDE showing visual node workflow, wave generator, effect blocks, and live projectM preview.',
      alt: 'milkLab Preset IDE screenshot',
      cropped: false
    },
    description: [
      [
        t('The bundled '),
        link('milkLab Preset IDE', 'gloss-milklab'),
        t(' eliminates hand-editing raw MilkDrop equations alone by combining a composable visual workflow with a live equation source editor.')
      ]
    ],
    behaviors: [
      [
        b('Automatic Library Sync: '),
        t('Edits saved in milkLab emit '),
        code('curationist:preset-state-changed'),
        t(' back to Curationist immediately—no manual re-import needed.')
      ]
    ]
  },

  // =========================================================================
  // CHAPTER 9 — MODALS, DIAGNOSTICS & STATUS BAR
  // =========================================================================
  {
    id: 'setup-wizard',
    groupId: 'chapter-modals',
    sectionNumber: '9.1',
    title: 'Welcome & OBS Setup Wizard',
    controlType: '2-Step Onboarding Modal',
    tutorialIds: ['setup-wizard-modal'],
    tutorialSummary:
      'Detects OBS Studio 33+, installs or updates the native C++ Curationist OBS plugin bundle in one click, and configures OBS WebSocket persistent auto-connect.',
    tutorialSteps: [
      'Step 1: Verify OBS Studio path and click Install OBS Plugin Now (then restart OBS to load the 3 sources).',
      'Step 2: Enable Tools -> WebSocket Server Settings in OBS, paste your password if enabled, and click Save & Connect to OBS.'
    ],
    screenshot: {
      key: 'setup-wizard.png',
      caption: 'Cropped Welcome & OBS Integration Setup Wizard modal showing Step 1 plugin detection and one-click installation.',
      alt: 'Curationist OBS Setup Wizard modal',
      cropped: true
    },
    description: [
      [
        t('Reopen anytime from '),
        code('File → OBS Setup & Connection Wizard...'),
        t(' or '),
        link('Preferences', 'preferences-modal'),
        t('. Performs SHA-256 verification against the bundled plugin payload.')
      ]
    ],
    behaviors: [
      [
        b('Installed Sources: '),
        t('Adds '),
        code('Curationist Audio'),
        t(', '),
        code('Curationist Video'),
        t(', and '),
        code('Curationist Visualizer'),
        t(' to OBS Studio’s Add Source ('),
        code('+'),
        t(') menu.')
      ]
    ]
  },
  {
    id: 'preferences-modal',
    groupId: 'chapter-modals',
    sectionNumber: '9.2',
    title: 'Preferences Modal (OBS Integration & Managed Storage)',
    controlType: 'Settings Modal',
    shortcut: 'Ctrl+,',
    tutorialIds: ['preferences-modal'],
    tutorialSummary:
      'Configure OBS WebSocket endpoint/password, Persistent Auto-Connect, default target OBS sources, Managed Storage paths, and legacy publish file paths.',
    tutorialSteps: [
      'Connect, Disconnect, or Refresh discovered OBS sources and open each source’s settings modal directly.',
      'Enable Persistent OBS WebSocket Connection so Curationist auto-reconnects and polls every 3s for new sources.',
      'Set Managed Storage folders for Audio, Video, and Presets and click Save Preferences.'
    ],
    screenshot: {
      key: 'preferences-modal.png',
      caption: 'Cropped Preferences modal showing OBS WebSocket connection, plugin install status, source bindings, and Managed Storage paths.',
      alt: 'Curationist Preferences modal cropped screenshot',
      cropped: true
    },
    description: [
      [
        t('Centralizes '),
        link('OBS WebSocket', 'gloss-obs-websocket'),
        t(' configuration, native plugin maintenance, and '),
        link('Managed Storage', 'gloss-managed-storage'),
        t(' paths.')
      ]
    ],
    behaviors: [
      [
        b('Self-Healing Source Binding: '),
        t('If you delete and recreate a source in OBS, Preferences and the 3-second poller automatically rebind to the active source UUID.')
      ]
    ]
  },
  {
    id: 'obs-source-modals',
    groupId: 'chapter-modals',
    sectionNumber: '9.3',
    title: 'OBS Source Settings Modals (Audio, Video & Visualizer)',
    controlType: 'Per-Source Configuration Dialogs',
    tutorialIds: ['obs-led-toggle', 'obs-source-settings'],
    tutorialSummary:
      'Opened via the Sliders button next to each LIVE LED toggle. Configure Loop, Shuffle, Crossfade/Auto-Fade (-15s..+15s), Advance on Song Change, GPU shaders, and Audio Driver.',
    tutorialSteps: [
      'Audio Source Modal: Loop, Shuffle, Crossfade (-15s..+15s), plus Cover-Art Shaders (Brightness, Contrast, Saturation, Glow, Vignette, Bounce, Shake).',
      'Video Source Modal: Loop, Shuffle, Advance on Song Change, and Video Crossfade / Auto-Fade (-15s..+15s).',
      'Visualizer Source Modal: Visualization Audio Driver (OBS source/scene), Resolution, 10–60 FPS, Soft-Cut Transition (ms), Preset Interval, Auto-Advance, Loop, Shuffle, and Advance on Song Change.'
    ],
    description: [
      [
        t('Control every native C++ OBS plugin property directly inside Curationist without opening OBS source property dialogs.')
      ]
    ],
    behaviors: [
      [
        b('Signed Crossfade Scale (-15s to +15s): '),
        code('0s'),
        t(' = hard cut; '),
        code('+1s..+15s'),
        t(' = overlapping crossfade / GPU cross-dissolve; '),
        code('-1s..-15s'),
        t(' = sequential fade-out to black/silence before fading in the next item (no overlap).')
      ]
    ]
  },
  {
    id: 'output-log-panel',
    groupId: 'chapter-modals',
    sectionNumber: '9.4',
    title: 'Output & Activity Log Drawer',
    controlType: 'Resizable Diagnostic Drawer',
    shortcut: 'Ctrl+` or Ctrl+J',
    tutorialIds: ['output-log-panel'],
    tutorialSummary:
      'View timestamped Info, Warning, and Error entries across OBS WebSocket, projectM, import, and publish operations, with filtering, copy, and disk .log access.',
    tutorialSteps: [
      'Filter by All, Warnings & Errors, or Errors, or type text into the filter box.',
      'Click any row with a "details" hint to expand stack/command diagnostics.',
      'Click Open .log File or the Popout icon to reveal the persistent log file in Windows Explorer.'
    ],
    screenshot: {
      key: 'output-log.png',
      caption: 'Cropped Output & Activity Log drawer showing severity filter pills, search box, disk .log buttons, and timestamped entries.',
      alt: 'Output and Activity Log drawer cropped screenshot',
      cropped: true
    },
    description: [
      [
        t('Automatically opens whenever an error occurs and persists logs to disk so issues during live broadcasts can be inspected afterward.')
      ]
    ],
    behaviors: [
      [
        b('Clear vs. Disk Preservation: '),
        t('Clicking the Trash icon clears the on-screen drawer while keeping the persistent '),
        code('.log'),
        t(' file on disk intact.')
      ]
    ]
  },
  {
    id: 'status-bar',
    groupId: 'chapter-modals',
    sectionNumber: '9.5',
    title: 'Status Bar (DB Telemetry, Log Pill & Publish Action)',
    controlType: 'Bottom 24px Status Strip',
    tutorialIds: ['status-bar'],
    tutorialSummary:
      'Displays SQLite status, track/video/preset counts, the latest activity toast (click to open Output Log), error/warning badges, and active workspace Synced / Publish button.',
    tutorialSteps: [
      'Click the activity message or Log pill to toggle the Output & Activity Log drawer (Ctrl+`).',
      'When your active workspace shows MODIFIED (Draft), click the Publish button on the far right to sync OBS.'
    ],
    screenshot: {
      key: 'status-bar.png',
      caption: 'Cropped Status Bar showing SQLite Connected, item counts, activity message, Log button with counts, and Publish/Synced state.',
      alt: 'Curationist Status Bar cropped screenshot',
      cropped: true
    },
    description: [
      [
        t('Provides continuous low-noise verification of database, log, and '),
        link('Publish', 'gloss-publish'),
        t(' synchronization.')
      ]
    ],
    behaviors: [
      [
        b('Context-Aware Sync Pill: '),
        t('Reflects the active workspace ('),
        code('saved-playlists.json'),
        t(' for Audio, '),
        code('Curationist Video'),
        t(' for Video, '),
        code('obSpiltMilk'),
        t(' for Visualizer).')
      ]
    ]
  }
]

export const USER_GUIDE_GLOSSARY: GlossaryEntry[] = [
  {
    id: 'gloss-activity-bar',
    term: 'Activity Bar',
    references: [
      { sectionNumber: '§1.1', label: 'Studio Layout', targetId: 'layout-overview' },
      { sectionNumber: '§3.1–3.4', label: 'Activity Bar Controls', targetId: 'activity-audio' }
    ],
    definition: [
      t('The 48px vertical navigation rail on the far left of Curationist used to switch between Audio ('),
      code('Ctrl+1'),
      t('), Video ('),
      code('Ctrl+2'),
      t('), and Visualizer ('),
      code('Ctrl+3'),
      t(') workspaces or open Preferences ('),
      code('Ctrl+,'),
      t(').')
    ]
  },
  {
    id: 'gloss-advance-on-song-change',
    term: 'Advance on Song Change',
    references: [
      { sectionNumber: '§7.2', label: 'Video Preview & Publish', targetId: 'video-preview-publish' },
      { sectionNumber: '§8.2', label: 'Visualizer Preview', targetId: 'preset-projectm-preview' },
      { sectionNumber: '§9.3', label: 'OBS Source Modals', targetId: 'obs-source-modals' }
    ],
    definition: [
      t('An OBS source option for '),
      code('Curationist Video'),
      t(' and '),
      code('Curationist Visualizer'),
      t(' that automatically transitions to the next clip or '),
      code('.milk'),
      t(' preset whenever '),
      code('Curationist Audio'),
      t(' advances to a new track.')
    ]
  },
  {
    id: 'gloss-amber-lcd',
    term: 'Amber LCD Summary Module',
    references: [
      { sectionNumber: '§4.10', label: 'Amber LCD Summary', targetId: 'ucs-amber-lcd' },
      { sectionNumber: '§4.1', label: 'UCS Deck Layout', targetId: 'ucs-deck-layout' }
    ],
    definition: [
      t('The retro amber backlit 3-row telemetry panel inside the '),
      link('UCS', 'ucs-deck-layout'),
      t(' showing Elapsed/Remaining clocks, low-time (<30s) flash warnings, and '),
      code('Now ← Next'),
      t(' items for Audio, Video, and Visualizer.')
    ]
  },
  {
    id: 'gloss-audio-driver',
    term: 'Audio Driver (Visualizer)',
    references: [
      { sectionNumber: '§4.12', label: 'Visualizer Preview Module', targetId: 'ucs-preset-module' },
      { sectionNumber: '§9.3', label: 'OBS Source Modals', targetId: 'obs-source-modals' }
    ],
    definition: [
      t('The OBS audio source or scene mix selected in '),
      code('Curationist Visualizer'),
      t(' settings (typically '),
      code('Curationist Audio'),
      t(') whose live PCM waveform/FFT drives MilkDrop shader reactivity.')
    ]
  },
  {
    id: 'gloss-crossfade',
    term: 'Crossfade / Auto-Fade (-15s to +15s)',
    references: [
      { sectionNumber: '§4.9', label: 'UCS Audio Shuttle', targetId: 'ucs-audio-shuttle' },
      { sectionNumber: '§7.2', label: 'Video Preview & Publish', targetId: 'video-preview-publish' },
      { sectionNumber: '§9.3', label: 'OBS Source Modals', targetId: 'obs-source-modals' }
    ],
    definition: [
      t('Signed transition timing for '),
      code('Curationist Audio'),
      t(' and '),
      code('Curationist Video'),
      t(': '),
      code('0s'),
      t(' performs a hard cut, positive '),
      code('+1s..+15s'),
      t(' overlaps outgoing and incoming media, and negative '),
      code('-1s..-15s'),
      t(' fades completely out before fading the next item in.')
    ]
  },
  {
    id: 'gloss-milkyway-plugin',
    term: 'Curationist OBS Plugin Bundle',
    references: [
      { sectionNumber: '§9.1', label: 'Setup Wizard', targetId: 'setup-wizard' },
      { sectionNumber: '§9.2', label: 'Preferences Modal', targetId: 'preferences-modal' }
    ],
    definition: [
      t('The native C++ OBS Studio 33+ plugin bundle installed into '),
      code('%ProgramData%\\obs-studio\\plugins\\curationist'),
      t(' providing '),
      code('Curationist Audio'),
      t(', '),
      code('Curationist Video'),
      t(', and '),
      code('Curationist Visualizer'),
      t(' sources (version-locked to Curationist).')
    ]
  },
  {
    id: 'gloss-detachable-popout',
    term: 'Detachable Popout (DetachablePortal)',
    references: [
      { sectionNumber: '§4.8', label: 'Performance & Detach', targetId: 'ucs-master-perf' },
      { sectionNumber: '§4.11', label: 'Video Preview Module', targetId: 'ucs-video-module' },
      { sectionNumber: '§4.12', label: 'Visualizer Preview Module', targetId: 'ucs-preset-module' }
    ],
    definition: [
      t('A secondary Electron child window created via '),
      code('DetachablePortal'),
      t(' that lets you float the entire UCS, Video monitor, or Visualizer monitor onto another screen without interrupting playback.')
    ]
  },
  {
    id: 'gloss-dockable-section',
    term: 'Dockable Section',
    references: [
      { sectionNumber: '§1.1', label: 'Studio Layout', targetId: 'layout-overview' },
      { sectionNumber: '§2.1', label: 'Title Bar View Menu', targetId: 'titlebar-menus' }
    ],
    definition: [
      t('A collapsible, reorderable sidebar panel in Audio, Video, or Visualizer workspaces that can move between Left and Right columns or be toggled from the '),
      b('View'),
      t(' menu.')
    ]
  },
  {
    id: 'gloss-fade-in-play-all',
    term: 'Fade-In Play All (6s Sequenced)',
    references: [
      { sectionNumber: '§4.6', label: 'Fade-In Play All Button', targetId: 'ucs-master-fade-in' }
    ],
    definition: [
      t('Master macro button with a Cyan LED that arms all 3 '),
      link('LIVE', 'gloss-ob-mode'),
      t(' channels and fades in Video (3s), Audio (at 1.5s for 1.5s, completing together at 3s), and Visualizer (3s–6s).')
    ]
  },
  {
    id: 'gloss-fade-out-stop-all',
    term: 'Fade-Out Stop All (Staged / Immediate)',
    references: [
      { sectionNumber: '§4.7', label: 'Fade-Out Stop All Button', targetId: 'ucs-master-fade-out' }
    ],
    definition: [
      t('Dual-action Master macro button: a single click stages an Amber waiting state to trigger 6s before the current track ends naturally; a 0.5s long-press (or click with ≤6s left) triggers an immediate Crimson 6s sequenced fade-out across Visualizer, Audio, and Video.')
    ]
  },
  {
    id: 'gloss-folder-tree',
    term: 'Folder Tree Filter',
    references: [
      { sectionNumber: '§6.1', label: 'MP3 Logical Libraries', targetId: 'music-libraries' },
      { sectionNumber: '§7.1', label: 'Video Libraries', targetId: 'video-libraries' }
    ],
    definition: [
      t('Collapsible recursive directory tree inside Library panels showing asset counts per disk folder so you can filter the main table by physical directory structure.')
    ]
  },
  {
    id: 'gloss-help-led',
    term: 'Help LED Toggle',
    references: [
      { sectionNumber: '§4.3', label: 'Help LED Toggle', targetId: 'ucs-master-help' },
      { sectionNumber: '§2.1', label: 'Help Menu', targetId: 'titlebar-menus' }
    ],
    definition: [
      t('Sky-Blue hardware LED icon button right-aligned in the application Title Bar just left of Minimize (shortcut '),
      code('F1'),
      t(') that opens or closes the in-app Comprehensive User Guide and its portable HTML exporter.')
    ]
  },
  {
    id: 'gloss-id3',
    term: 'ID3v2 Tags',
    references: [
      { sectionNumber: '§6.4', label: 'ID3 & Cover Art Inspector', targetId: 'music-id3-inspector' }
    ],
    definition: [
      t('Standard metadata frames embedded inside MP3/audio files (Title, Artist, Album, Year, Genre, Track #, Comment, Cover Art, POPM ratings, and lyrics) inspected and written by Curationist.')
    ]
  },
  {
    id: 'gloss-ob-mode',
    term: 'LIVE Mode',
    references: [
      { sectionNumber: '§4.2', label: 'Master LIVE Toggle', targetId: 'ucs-master-module' },
      { sectionNumber: '§4.9', label: 'UCS Audio Shuttle', targetId: 'ucs-audio-shuttle' },
      { sectionNumber: '§4.11', label: 'UCS Video Preview', targetId: 'ucs-video-module' },
      { sectionNumber: '§4.12', label: 'UCS Visualizer Preview', targetId: 'ucs-preset-module' }
    ],
    definition: [
      t('Per-channel broadcast mode toggled by a '),
      code('LIVE'),
      t(' LED button. When ON, shuttle transport and double-clicks drive the live OBS source over WebSocket and mute local preview playback so audio never doubles.')
    ]
  },
  {
    id: 'gloss-logical-library',
    term: 'Logical Library',
    references: [
      { sectionNumber: '§6.1', label: 'MP3 Logical Libraries', targetId: 'music-libraries' },
      { sectionNumber: '§7.1', label: 'Video Libraries', targetId: 'video-libraries' },
      { sectionNumber: '§8.1', label: 'Preset Libraries', targetId: 'preset-libraries' }
    ],
    definition: [
      t('A named collection stored in SQLite that groups tracks, video clips, or presets independently of their physical folders on disk.')
    ]
  },
  {
    id: 'gloss-managed-storage',
    term: 'Managed Storage',
    references: [
      { sectionNumber: '§6.1', label: 'MP3 Logical Libraries', targetId: 'music-libraries' },
      { sectionNumber: '§9.2', label: 'Preferences Modal', targetId: 'preferences-modal' }
    ],
    definition: [
      t('Dedicated Curationist-managed folders (configured in Preferences) where imported or consolidated audio, video, and '),
      code('.milk'),
      t(' assets can be copied or moved for self-contained portable curation.')
    ]
  },
  {
    id: 'gloss-master-ob-toggle',
    term: 'Master LIVE Toggle',
    references: [
      { sectionNumber: '§4.2', label: 'Master LIVE Toggle', targetId: 'ucs-master-module' },
      { sectionNumber: '§4.1', label: 'UCS Deck Layout', targetId: 'ucs-deck-layout' }
    ],
    definition: [
      t('The 3-position vertical switch in the UCS Master Module with an embedded glowing LIVE header. Down (Grey) = ALL OFF, Center (Amber) = MIXED, Up (Emerald-Teal/Amber) = ALL ON across Audio, Video, and Visualizer OBS channels.')
    ]
  },
  {
    id: 'gloss-milkdrop',
    term: 'MilkDrop (.milk Preset)',
    references: [
      { sectionNumber: '§8.1', label: 'Preset Libraries & Validator', targetId: 'preset-libraries' },
      { sectionNumber: '§8.3', label: 'milkLab Preset IDE', targetId: 'milklab-ide' }
    ],
    definition: [
      t('Plain-text GPU shader & equation preset file format rendered by projectM / MilkDrop to produce audio-reactive real-time visuals.')
    ]
  },
  {
    id: 'gloss-milklab',
    term: 'milkLab Preset IDE',
    references: [
      { sectionNumber: '§8.3', label: 'milkLab Preset IDE', targetId: 'milklab-ide' },
      { sectionNumber: '§2.1', label: 'File Menu', targetId: 'titlebar-menus' }
    ],
    definition: [
      t('Curationist’s bundled MilkDrop authoring studio ('),
      code('Ctrl+N'),
      t(' / '),
      code('Ctrl+E'),
      t(') offering a node-based visual workflow, live equation linting, live projectM preview, and automatic SQLite library sync.')
    ]
  },
  {
    id: 'gloss-nowplaylisting',
    term: 'nowPlaylisting (saved-playlists.json)',
    references: [
      { sectionNumber: '§6.3', label: 'Music Playlists & Staging', targetId: 'music-playlists' },
      { sectionNumber: '§9.5', label: 'Status Bar', targetId: 'status-bar' }
    ],
    definition: [
      t('JSON playlist interchange format exported when publishing Audio playlists, ensuring compatibility with the '),
      code('nowPlaylisting'),
      t(' OBS ecosystem.')
    ]
  },
  {
    id: 'gloss-obs-studio',
    term: 'OBS Studio (33.0+)',
    references: [
      { sectionNumber: '§9.1', label: 'Setup Wizard', targetId: 'setup-wizard' },
      { sectionNumber: '§9.2', label: 'Preferences Modal', targetId: 'preferences-modal' }
    ],
    definition: [
      t('Open Broadcaster Software host required (version 33.0 or newer, 64-bit) to run Curationist’s native C++ Audio, Video, and Visualizer scene sources.')
    ]
  },
  {
    id: 'gloss-obs-websocket',
    term: 'OBS WebSocket v5',
    references: [
      { sectionNumber: '§9.1', label: 'Setup Wizard', targetId: 'setup-wizard' },
      { sectionNumber: '§9.2', label: 'Preferences Modal', targetId: 'preferences-modal' }
    ],
    definition: [
      t('OBS Studio’s built-in WebSocket RPC protocol (default '),
      code('ws://127.0.0.1:4455'),
      t(') used by Curationist to discover sources, publish queues, poll telemetry, and execute Master transport macros.')
    ]
  },
  {
    id: 'gloss-obspiltmilk',
    term: 'obSpiltMilk (library.json / playlist.dat)',
    references: [
      { sectionNumber: '§8.1', label: 'Preset Libraries', targetId: 'preset-libraries' },
      { sectionNumber: '§8.2', label: 'Visualizer Queue Panel', targetId: 'preset-projectm-preview' }
    ],
    definition: [
      t('Preset library and sequential playlist interchange format supported by Curationist Visualizer for importing and publishing '),
      code('.milk'),
      t(' collections.')
    ]
  },
  {
    id: 'gloss-output-log',
    term: 'Output & Activity Log',
    references: [
      { sectionNumber: '§9.4', label: 'Output Log Drawer', targetId: 'output-log-panel' },
      { sectionNumber: '§9.5', label: 'Status Bar', targetId: 'status-bar' }
    ],
    definition: [
      t('Collapsible diagnostic drawer ('),
      code('Ctrl+`'),
      t(' or '),
      code('Ctrl+J'),
      t(') streaming live Info/Warning/Error events and linking directly to the persistent '),
      code('.log'),
      t(' file on disk.')
    ]
  },
  {
    id: 'gloss-performance-mode',
    term: 'Performance Mode',
    references: [
      { sectionNumber: '§4.8', label: 'Performance & Detach', targetId: 'ucs-master-perf' }
    ],
    definition: [
      t('Fullscreen broadcast command layout (toggled from Row 3 of the UCS Master Module; exit with '),
      code('Esc'),
      t(') featuring dual large Video + Visualizer monitors above Master, Audio, and Amber LCD controls.')
    ]
  },
  {
    id: 'gloss-popm',
    term: 'POPM (Popularimeter Rating)',
    references: [
      { sectionNumber: '§6.2', label: 'Audio Library Grid', targetId: 'music-table-toolbar' },
      { sectionNumber: '§6.4', label: 'ID3 Inspector', targetId: 'music-id3-inspector' }
    ],
    definition: [
      t('ID3v2 standard tag frame storing 1–5 star ratings inside MP3 files, synchronized with Curationist’s inline Star Rating column and filter.')
    ]
  },
  {
    id: 'gloss-projectm',
    term: 'projectM (v4)',
    references: [
      { sectionNumber: '§4.12', label: 'UCS Visualizer Preview', targetId: 'ucs-preset-module' },
      { sectionNumber: '§8.1', label: 'Preset Validator', targetId: 'preset-libraries' },
      { sectionNumber: '§8.2', label: 'Embedded projectM Preview', targetId: 'preset-projectm-preview' }
    ],
    definition: [
      t('Open-source cross-platform MilkDrop shader engine bundled via '),
      code('projectM-4.dll'),
      t(' for both in-app live previewing and OBS '),
      code('Curationist Visualizer'),
      t(' rendering.')
    ]
  },
  {
    id: 'gloss-publish',
    term: 'Publish (Atomic Queue Staging)',
    references: [
      { sectionNumber: '§2.2', label: 'Unpublished Draft Badge', targetId: 'titlebar-draft-badge' },
      { sectionNumber: '§6.3', label: 'Music Playlists', targetId: 'music-playlists' },
      { sectionNumber: '§7.2', label: 'Video Publish', targetId: 'video-preview-publish' },
      { sectionNumber: '§9.5', label: 'Status Bar', targetId: 'status-bar' }
    ],
    definition: [
      t('Writes deduplicated assets and playlist manifests into '),
      code('%AppData%\\Curationist\\published'),
      t(' and pushes updated queues to connected OBS sources—keeping local edits isolated as drafts until published.')
    ]
  },
  {
    id: 'gloss-soft-cut',
    term: 'Soft-Cut Transition',
    references: [
      { sectionNumber: '§8.2', label: 'Visualizer Preview', targetId: 'preset-projectm-preview' },
      { sectionNumber: '§9.3', label: 'OBS Source Modals', targetId: 'obs-source-modals' }
    ],
    definition: [
      t('Configurable blend duration ('),
      code('0–30,000 ms'),
      t(') used by '),
      code('Curationist Visualizer'),
      t(' when morphing smoothly from one '),
      code('.milk'),
      t(' preset to the next.')
    ]
  },
  {
    id: 'gloss-sqlite',
    term: 'SQLite Database',
    references: [
      { sectionNumber: '§1.1', label: 'Studio Layout', targetId: 'layout-overview' },
      { sectionNumber: '§9.5', label: 'Status Bar', targetId: 'status-bar' }
    ],
    definition: [
      t('Local embedded database under '),
      code('%AppData%\\curationist'),
      t(' storing all Audio, Video, and Preset libraries, playlists, ratings, validation flags, and application preferences.')
    ]
  },
  {
    id: 'gloss-sylt',
    term: 'SYLT / LRC Lyrics',
    references: [
      { sectionNumber: '§6.4', label: 'ID3 & Lyrics Inspector', targetId: 'music-id3-inspector' }
    ],
    definition: [
      t('Time-synchronized lyric formats (ID3v2 '),
      code('SYLT'),
      t(' frames and '),
      code('.lrc'),
      t(' timestamps) supported alongside plain unsynced lyrics in the ID3 Inspector.')
    ]
  },
  {
    id: 'gloss-tutorial-bar',
    term: 'Tutorial Bar (Interactive Hover Tutorial)',
    references: [
      { sectionNumber: '§5.1', label: 'Interactive Hover Tutorial Bar', targetId: 'tutorial-bar-overview' },
      { sectionNumber: '§4.4', label: 'Tutorial LED Toggle', targetId: 'ucs-master-tutorial' }
    ],
    definition: [
      t('Contextual lower deck row positioned directly above the UCS when Tutorial Mode is active; reveals a control’s walkthrough after a 2-second pointer dwell and includes a discrete '),
      code('×'),
      t(' Close/Hide button that disarms Tutorial Mode.')
    ]
  },
  {
    id: 'gloss-ucs',
    term: 'Universal Control Surface (UCS)',
    references: [
      { sectionNumber: '§4.1', label: 'UCS Deck Layout', targetId: 'ucs-deck-layout' },
      { sectionNumber: '§4.2–4.12', label: 'UCS Modules', targetId: 'ucs-master-module' }
    ],
    definition: [
      t('The persistent lower transport deck housing the Master Module, Audio Shuttle, Amber LCD Summary, Video Preview, and Preset Visualizer Preview across all workspaces.')
    ]
  }
]

const TUTORIAL_ID_MAP: Map<string, GuideControlSection> = (() => {
  const map = new Map<string, GuideControlSection>()
  for (const sec of USER_GUIDE_SECTIONS) {
    for (const tid of sec.tutorialIds) {
      map.set(tid, sec)
    }
  }
  return map
})()

export function getTutorialEntryById(tutorialId: string): GuideControlSection | null {
  return TUTORIAL_ID_MAP.get(tutorialId) || null
}

export function getSectionById(sectionId: string): GuideControlSection | null {
  return USER_GUIDE_SECTIONS.find((s) => s.id === sectionId) || null
}
