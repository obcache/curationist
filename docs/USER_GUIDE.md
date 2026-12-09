<a id="top"></a>
# Curationist v1.3.9 — Comprehensive User Guide & UX Control Reference

> A control-by-control visual reference for **Curationist Studio**, organized strictly by UX control with cropped area screenshots, layout navigation links, and an alphabetical [Glossary](#chapter-glossary) with hyperlinked section references next to each defined term.

**Quick Jumps:** [1. Layout Familiarity](#chapter-layout) · [4. Universal Control Surface](#chapter-ucs) · [5. Interactive Tutorial Bar](#chapter-tutorial) · [Keyboard Shortcuts](#keyboard-shortcuts) · [10. Glossary](#chapter-glossary)

---

<a id="table-of-contents"></a>
## Table of Contents

- [1. Layout Familiarity & Quick Navigation](#chapter-layout)
  - [1.1 Studio Shell Architecture & Zone Map](#layout-overview)
- [2. Title Bar & Application Menus](#chapter-titlebar)
  - [2.1 Menu Bar (File, View, Help)](#titlebar-menus)
  - [2.2 Unpublished Draft Badge & Window Controls](#titlebar-draft-badge)
- [3. Activity Bar Controls](#chapter-activitybar)
  - [3.1 Audio Workspace Selector (Disc Icon)](#activity-audio)
  - [3.2 Video Workspace Selector (Film Icon)](#activity-video)
  - [3.3 Visualizer Workspace Selector (Sparkles Icon)](#activity-presets)
  - [3.4 Preferences Launcher (Gear Icon)](#activity-preferences)
- [4. Universal Control Surface (UCS)](#chapter-ucs)
  - [4.1 UCS Modular Deck, Top-Edge Resize & Module Reordering](#ucs-deck-layout)
  - [4.2 Master LIVE Toggle (3-Position Vertical Switch)](#ucs-master-module)
  - [4.3 Help LED Toggle (Title Bar User Guide & Portable HTML Download)](#ucs-master-help)
  - [4.4 Tutorial LED Toggle (Title Bar Interactive Hover Mode)](#ucs-master-tutorial)
  - [4.5 Play All LED Button](#ucs-master-play-all)
  - [4.6 Fade-In Play All LED Button (6s Sequenced)](#ucs-master-fade-in)
  - [4.7 Fade-Out Stop All LED Button (Stage / Long-Press)](#ucs-master-fade-out)
  - [4.8 Performance Mode & Detach/Popout Strip (UCS Layout Controls)](#ucs-master-perf)
  - [4.9 UCS Audio Shuttle & Source Settings](#ucs-audio-shuttle)
  - [4.10 Amber LCD Summary Telemetry Module](#ucs-amber-lcd)
  - [4.11 UCS Video Preview Module](#ucs-video-module)
  - [4.12 UCS Visualizer Preview Module (projectM)](#ucs-preset-module)
- [5. Interactive Hover Tutorial Bar](#chapter-tutorial)
  - [5.1 Interactive Hover Tutorial Bar (2s Dwell & Close/Hide)](#tutorial-bar-overview)
- [6. Audio Workspace Controls (Ctrl+1)](#chapter-audio)
  - [6.1 MP3 Logical Libraries & Recursive Folder Tree Filter](#music-libraries)
  - [6.2 Audio Library Grid, Search, Star Filter, Import & Bulk Actions](#music-table-toolbar)
  - [6.3 All Known Playlists & Multi-Playlist Staging](#music-playlists)
  - [6.4 ID3 Tag, Cover Art & Lyrics Inspector](#music-id3-inspector)
- [7. Video Workspace Controls (Ctrl+2)](#chapter-video)
  - [7.1 Video Libraries, Clip Grid & Folder Tree](#video-libraries)
  - [7.2 Video Preview Shuttle & Active OBS Video Playlist](#video-preview-publish)
- [8. Visualizer Workspace & milkLab IDE Controls (Ctrl+3)](#chapter-visualizer)
  - [8.1 Preset Libraries, .milk Validator & Shader Inspector](#preset-libraries)
  - [8.2 Embedded projectM Preview & Active Preset Playlist](#preset-projectm-preview)
  - [8.3 Bundled milkLab Preset IDE](#milklab-ide)
- [9. Setup Wizard, Preferences, OBS Source Modals, Log & Status Bar](#chapter-modals)
  - [9.1 Welcome & OBS Setup Wizard](#setup-wizard)
  - [9.2 Preferences Modal (OBS Integration & Managed Storage)](#preferences-modal)
  - [9.3 OBS Source Settings Modals (Audio, Video & Visualizer)](#obs-source-modals)
  - [9.4 Output & Activity Log Drawer](#output-log-panel)
  - [9.5 Status Bar (DB Telemetry, Log Pill & Publish Action)](#status-bar)
- [10. Glossary (33 terms)](#chapter-glossary)

---

<a id="chapter-layout"></a>
## 1. Layout Familiarity & Quick Navigation

*Visual orientation across Curationist Studio’s five persistent desktop zones.*

### Layout Zone Navigation Map

| Zone | Studio Location | Jump Link |
| :--- | :--- | :--- |
| **§1. Layout Familiarity & Quick Navigation** | Full studio shell, docked panels, and persistent broadcast deck | [Go to §1](#chapter-layout) |
| **§2. Title Bar & Application Menus** | Top 32px window bar | [Go to §2](#chapter-titlebar) |
| **§3. Activity Bar Controls** | Far-left vertical 48px rail | [Go to §3](#chapter-activitybar) |
| **§4. Universal Control Surface (UCS)** | Persistent lower deck above the Status Bar | [Go to §4](#chapter-ucs) |
| **§5. Interactive Hover Tutorial Bar** | Contextual row directly above the UCS when Tutorial Mode is armed | [Go to §5](#chapter-tutorial) |
| **§6. Audio Workspace Controls (Ctrl+1)** | Main workbench when Audio mode is active | [Go to §6](#chapter-audio) |
| **§7. Video Workspace Controls (Ctrl+2)** | Main workbench when Video mode is active | [Go to §7](#chapter-video) |
| **§8. Visualizer Workspace & milkLab IDE Controls (Ctrl+3)** | Main workbench when Visualizer mode is active (plus standalone milkLab window) | [Go to §8](#chapter-visualizer) |
| **§9. Setup Wizard, Preferences, OBS Source Modals, Log & Status Bar** | Modal dialogs, collapsible diagnostic drawer, and bottom 24px Status Bar | [Go to §9](#chapter-modals) |

<a id="keyboard-shortcuts"></a>
### Global Keyboard Shortcuts

| Shortcut | UX Control | Action |
| :--- | :--- | :--- |
| `F1` | [Help LED Toggle / Help Menu](#ucs-master-help) | Toggle the comprehensive in-app User Guide & Control Reference |
| `Ctrl+1` | [Audio Workspace Button](#activity-audio) | Switch to the Curationist Audio (MP3) curation workspace |
| `Ctrl+2` | [Video Workspace Button](#activity-video) | Switch to the Curationist Video (clip) curation workspace |
| `Ctrl+3` | [Visualizer Workspace Button](#activity-presets) | Switch to the Curationist Visualizer (.milk preset) workspace |
| `Ctrl+N` | [milkLab New Preset](#milklab-ide) | Create a new MilkDrop (.milk) preset in the bundled milkLab Preset IDE |
| `Ctrl+E` | [milkLab Edit Preset](#milklab-ide) | Edit the currently selected .milk preset in milkLab Preset IDE |
| `Ctrl+,` | [Preferences Gear](#preferences-modal) | Open Preferences (OBS WebSocket, Plugin Install, Managed Storage & File Paths) |
| `Ctrl+` / Ctrl+J` | [Output & Activity Log Toggle](#output-log-panel) | Show or hide the Output & Activity Log diagnostic drawer |
| `Esc` | [Performance Mode Exit](#ucs-master-perf) | Exit fullscreen Performance Mode (or close an open modal/lightbox) |

<a id="layout-overview"></a>
### 1.1 Studio Shell Architecture & Zone Map

**Control Type:** Workspace Layout

![Full Curationist desktop application window layout](screenshots/guide/studio-overview.png)
*Full Curationist Studio layout showing Title Bar, Activity Bar, Dockable Audio Workbench, Universal Control Surface, and Status Bar.*

Curationist is structured like an engineering IDE so thousands of tracks, video clips, and [MilkDrop (.milk) presets](#gloss-milkdrop) remain scannable without modal clutter. Every screen keeps five structural zones anchored in place:

- **1. Title Bar (Top):** Contains the [File, View, and Help menus](#titlebar-menus), active workspace title, [Unpublished Draft badge](#titlebar-draft-badge), and native window buttons.
- **2. Activity Bar (Far Left):** Switches instantly between [Audio (Ctrl+1)](#activity-audio), [Video (Ctrl+2)](#activity-video), and [Visualizer (Ctrl+3)](#activity-presets), plus [Preferences (Ctrl+,)](#activity-preferences).
- **3. Dockable Workbench (Center):** Split into left/right [Dockable Sections](#gloss-dockable-section) and a central virtualized media table with resizable/reorderable columns.
- **4. Universal Control Surface (Lower Deck):** Always-on live broadcast deck combining the [Master Module](#ucs-master-module), [Audio Shuttle](#ucs-audio-shuttle), [Amber LCD Summary](#ucs-amber-lcd), [Video Preview](#ucs-video-module), and [Visualizer Preview](#ucs-preset-module). When Tutorial Mode is armed, the [Interactive Hover Tutorial Bar](#tutorial-bar-overview) rises directly above this deck.
- **5. Status Bar (Bottom Edge):** Displays SQLite database health, library totals, latest activity message, [Output Log toggle](#status-bar), and one-click [Publish](#gloss-publish) status.

**Related Controls:** [Title Bar Menus](#titlebar-menus) · [Universal Control Surface](#ucs-master-module) · [Tutorial Bar](#tutorial-bar-overview) · [↑ Back to ToC](#table-of-contents)

---

<a id="chapter-titlebar"></a>
## 2. Title Bar & Application Menus

*Global commands, draft status badge, workspace menu shortcuts, and window controls.*

<a id="titlebar-menus"></a>
### 2.1 Menu Bar (File, View, Help)

**Control Type:** Top Menu Bar

![Curationist Title Bar cropped view](screenshots/guide/titlebar-menus.png)
*Cropped Title Bar showing brand badge, File / View / Help menus, active workspace indicator, draft badge, and window controls.*

The frameless 32px **Title Bar** acts as both window drag region and global command bar.

- **File Menu:** Launch [milkLab Preset IDE](#milklab-ide) (`Ctrl+N` New / `Ctrl+E` Edit), open [Preferences](#preferences-modal) (`Ctrl+,`), reopen the [OBS Setup & Connection Wizard](#setup-wizard), or trigger [Publish](#gloss-publish) actions.
- **View Menu:** Switch workspaces (`Ctrl+1/2/3`), show/hide individual [Dockable Sections](#gloss-dockable-section), click **Show All Panels**, toggle the [Output & Activity Log](#output-log-panel) (`` Ctrl+` ``), open the raw `.log` file on disk, or run **Reset Dockable Panel Layout** (also resets UCS module order & height).
- **Help Menu:** Opens the [Comprehensive User Guide](#ucs-master-help) (`F1`) or toggles the [Interactive Hover Tutorial Bar](#ucs-master-tutorial).

[↑ Back to ToC](#table-of-contents)

<a id="titlebar-draft-badge"></a>
### 2.2 Unpublished Draft Badge & Window Controls

**Control Type:** Status Pill & Window Buttons

Curationist saves edits to its local [SQLite](#gloss-sqlite) database immediately while keeping your live [OBS Studio](#gloss-obs-studio) broadcast isolated until you explicitly [Publish](#gloss-publish).

- **Draft Safety:** Whenever Audio or Preset playlist/library changes differ from the last published snapshot, `Unpublished Draft Changes` appears in the Title Bar and the [Status Bar](#status-bar) highlights amber.

[↑ Back to ToC](#table-of-contents)

---

<a id="chapter-activitybar"></a>
## 3. Activity Bar Controls

*Left-edge rail for switching curation workspaces and opening Preferences.*

<a id="activity-audio"></a>
### 3.1 Audio Workspace Selector (Disc Icon) — `Ctrl+1`

**Control Type:** Activity Bar Button

![Curationist Activity Bar cropped screenshot](screenshots/guide/activity-bar.png)
*Cropped Activity Bar showing Audio (Ctrl+1), Video (Ctrl+2), Visualizer (Ctrl+3), and Preferences (Ctrl+,).*

Switches the central workbench to [Audio Workspace Controls](#music-libraries) while keeping the [Universal Control Surface](#ucs-master-module) untouched below.

- **Draft Dot:** An amber/cyan badge dot appears when Audio playlists or `saved-playlists.json` state have unpublished changes.

[↑ Back to ToC](#table-of-contents)

<a id="activity-video"></a>
### 3.2 Video Workspace Selector (Film Icon) — `Ctrl+2`

**Control Type:** Activity Bar Button

Switches the central workbench to [Video Workspace Controls](#video-libraries).

- **Draft Dot:** Indicates video playlist modifications waiting to be published to `Curationist Video` in OBS.

[↑ Back to ToC](#table-of-contents)

<a id="activity-presets"></a>
### 3.3 Visualizer Workspace Selector (Sparkles Icon) — `Ctrl+3`

**Control Type:** Activity Bar Button

Switches the central workbench to [Visualizer Workspace Controls](#preset-libraries).

- **Draft Dot:** Indicates preset library or `playlist.dat` edits pending publish to `obSpiltMilk` / `Curationist Visualizer`.

[↑ Back to ToC](#table-of-contents)

<a id="activity-preferences"></a>
### 3.4 Preferences Launcher (Gear Icon) — `Ctrl+,`

**Control Type:** Activity Bar Button

Direct shortcut at the bottom of the Activity Bar to [Preferences Modal](#preferences-modal).

- **Live Reload:** Saving Preferences immediately refreshes Audio, Video, and Preset workspace states.

[↑ Back to ToC](#table-of-contents)

---

<a id="chapter-ucs"></a>
## 4. Universal Control Surface (UCS)

*Always-on modular broadcast deck: Master commands, Shuttles, Amber LCD, Performance Mode & Popout.*

<a id="ucs-deck-layout"></a>
### 4.1 UCS Modular Deck, Top-Edge Resize & Module Reordering

**Control Type:** Persistent Transport Deck

![Full Universal Control Surface horizontal deck](screenshots/guide/ucs-full.png)
*Full Universal Control Surface showing the fixed layout strip, Master Module, Audio Shuttle, Routine Amber LCD Summary, Video Preview, and Visuals Preview.*

The [Universal Control Surface (UCS)](#gloss-ucs) stays docked across all three workspaces so you never lose live [OBS WebSocket](#gloss-obs-websocket) command while curating.

- **Vertical & Proportional Scaling:** Dragging the top 5px resize bar adjusts `--ucs-height` between `82px` and `168px` (persisted in `localStorage`). The Master module, Video preview, and Visuals preview scale proportionally in both width and height. Double-click to snap back to `90px`.
- **Labeled Drag Reordering:** Every draggable module carries a -90° bottom-up label inside its left drag grip (`Master`, `Audio`, `Routine`, `Video`, and `Visuals`). Reset order anytime from `View → Reset Dockable Panel Layout`.

[↑ Back to ToC](#table-of-contents)

<a id="ucs-master-module"></a>
### 4.2 Master LIVE Toggle (3-Position Vertical Switch)

**Control Type:** 3-Position Industrial Switch

![UCS Master Module showing vertical Master LIVE toggle and parallel stacked macro buttons](screenshots/guide/ucs-master-module.png)
*UCS Master Module: Vertical Master LIVE switch (with embedded glowing LIVE header) parallel to the 3 vertically stacked macro LED buttons (Play All, Fade-In, Fade-Out).*

Located inside the **Master** module alongside the 3 vertically stacked macro buttons, this 3-position vertical [Master LIVE Toggle](#gloss-master-ob-toggle) coordinates all three [LIVE](#gloss-ob-mode) channel toggles simultaneously and scales proportionally in width and height when resizing the UCS.

- **Lever-Click, Header-Click & Track-Click:** Click the `LIVE` header or metallic lever (`.master-ob-lever`) to flip between ALL ON and ALL OFF; click the upper half of the track for ON or the lower half for OFF; or use keyboard arrows / Space / Enter when focused.
- **Glowing LIVE State Relay:** The embedded `LIVE` label mirrors the switch state: muted grey (ALL OFF), glowing Amber (MIXED or standby), or glowing Emerald-Teal (ALL ON & OBS WebSocket connected). Hovering shows exact per-channel status in the tooltip.

[↑ Back to ToC](#table-of-contents)

<a id="ucs-master-help"></a>
### 4.3 Help LED Toggle (Title Bar User Guide & Portable HTML Download) — `F1`

**Control Type:** Title Bar LED Icon Toggle

Right-aligned in the application [Title Bar](#titlebar-menus) just inside the Minimize button, the **Help LED Toggle** opens Curationist’s in-app documentation and its one-click standalone HTML exporter.

- **Active State:** Illuminates Sky-Blue (`#38bdf8`) whenever the [User Guide](#layout-overview) viewer is open.
- **Portable Standalone HTML Export:** Use the **Download HTML** button inside the guide header to export a single self-contained `.html` file with inline CSS, interactive search, clickable `#anchor` hyperlinks, and base64-encoded screenshots.

[↑ Back to ToC](#table-of-contents)

<a id="ucs-master-tutorial"></a>
### 4.4 Tutorial LED Toggle (Title Bar Interactive Hover Mode)

**Control Type:** Title Bar LED Icon Toggle

Sitting right-aligned in the [Title Bar](#titlebar-menus) immediately to the left of the Minimize button, the **Tutorial LED Toggle** activates Curationist’s [Interactive Hover Tutorial Bar](#tutorial-bar-overview) for zero-interruption learn-by-doing guidance.

- **Synchronized Dismissal:** Clicking the discrete `×` Close/Hide button inside the [Tutorial Bar](#tutorial-bar-overview) turns this LED off immediately.

[↑ Back to ToC](#table-of-contents)

<a id="ucs-master-play-all"></a>
### 4.5 Play All LED Button

**Control Type:** LED Macro Button

Top button of the 3-button vertical macro column inside the [Master Module](#ucs-master-module). Ideal for hard-starting a stream scene cleanly.

- **Auto-Arm:** If any channel’s [LIVE](#gloss-ob-mode) toggle is OFF, **Play All** automatically enables all three before issuing the OBS `play_all` transport command.

[↑ Back to ToC](#table-of-contents)

<a id="ucs-master-fade-in"></a>
### 4.6 Fade-In Play All LED Button (6s Sequenced)

**Control Type:** LED Macro Button

Middle button of the vertical macro column. Produces a polished broadcast intro across all three [OBS Studio](#gloss-obs-studio) layers without manual fader riding.

- **Choreography:** `0.0s–3.0s` Video fades in → `1.5s–3.0s` Audio fades in (finishing simultaneously at `3.0s`) → `3.0s–6.0s` MilkDrop Visualizer fades in.

[↑ Back to ToC](#table-of-contents)

<a id="ucs-master-fade-out"></a>
### 4.7 Fade-Out Stop All LED Button (Stage / Long-Press)

**Control Type:** Dual-Action LED Macro Button

Bottom button of the vertical macro column. Designed for musical endings so you never cut a track mid-phrase or accidentally crossfade into the next song at the end of a set.

- **Sequenced Exit (6s) & Crossfade Protection:** Audio `autoAdvance` is temporarily suspended until audio stops (then automatically re-enabled for your next Play), preventing positive crossfades from triggering the next song or updating `artist.txt` / `track.txt` early. Visualizer fades out over `3s`, followed by Audio (`1.5s`) and Video (`3s`) fading out cleanly to stop.
- **Safety Cancel:** While pulsing **Amber**, clicking once disarms the staged exit, restores `autoAdvance`, and logs confirmation to the [Status Bar](#status-bar).

[↑ Back to ToC](#table-of-contents)

<a id="ucs-master-perf"></a>
### 4.8 Performance Mode & Detach/Popout Strip (UCS Layout Controls) — `Esc (exits Performance Mode)`

**Control Type:** Non-Draggable UCS Layout Strip

Anchored outside the draggable module track on the far left of the UCS (since these controls apply to the UCS layout itself), this strip provides instant access to [Performance Mode](#gloss-performance-mode) and [Detachable Popout](#gloss-detachable-popout) layouts.

- **Performance Mode:** Expands Video and Visualizer monitors into a large 50/50 split above a dedicated Master + Audio + Amber LCD bottom deck, with an OS Fullscreen button inside the top bar.
- **Zero-Drop Detach:** The underlying `<audio>` element stays mounted in the main window while [DetachablePortal](#gloss-detachable-popout) renders the floating deck—so local preview playback never glitches when popping out or re-docking.

[↑ Back to ToC](#table-of-contents)

<a id="ucs-audio-shuttle"></a>
### 4.9 UCS Audio Shuttle & Source Settings

**Control Type:** Audio Transport Module

![Cropped UCS Audio Shuttle module](screenshots/guide/ucs-audio-shuttle.png)
*Cropped UCS Audio Shuttle showing cover art, song hyperlink, LIVE LED + Sliders icon, transport buttons, scrub bar, and volume.*

Dual-mode transport controlling either local auditioning or your live `Curationist Audio` OBS source via [LIVE Mode](#gloss-ob-mode).

- **Epoch-Guarded OBS Seek:** Scrubbing in `LIVE` mode binds the seek request to the active track’s `playbackEpoch` and `mediaId` so an automatic track boundary never applies a stale seek.
- **Source Settings:** Click the `Sliders` icon to open [Curationist Audio Source Settings](#obs-source-modals).

[↑ Back to ToC](#table-of-contents)

<a id="ucs-amber-lcd"></a>
### 4.10 Amber LCD Summary Telemetry Module

**Control Type:** Retro Backlit Telemetry Display

![Cropped UCS Amber LCD Summary Module](screenshots/guide/ucs-amber-lcd.png)
*Cropped Amber LCD Summary Module showing Audio, Video, and Visualizer rows with clocks and Now <- Next slots.*

Provides an at-a-glance broadcast status board modeled on studio rack LCDs, tracking both local preview and live [OBS Studio](#gloss-obs-studio) telemetry.

- **Animated Transitions:** When any layer advances to its next item, the current label slides out while the incoming item slides in smoothly.

[↑ Back to ToC](#table-of-contents)

<a id="ucs-video-module"></a>
### 4.11 UCS Video Preview Module

**Control Type:** Video Monitor & Transport

![Cropped UCS Video Preview Module](screenshots/guide/ucs-video-module.png)
*Cropped UCS Video Preview Module showing monitor viewport, LIVE LED + Sliders, transport controls, and Maximize/Popout buttons.*

Compact live monitor for `Curationist Video` that scales proportionally as you resize the [UCS](#ucs-deck-layout) vertically.

- **OBS Cursor Sync:** When `LIVE` is ON, the preview resolves the published asset and automatically keeps its playhead aligned with the live OBS source.

[↑ Back to ToC](#table-of-contents)

<a id="ucs-preset-module"></a>
### 4.12 UCS Visualizer Preview Module (projectM)

**Control Type:** Live Shader Monitor & Transport

![Cropped UCS Visualizer Preview Module](screenshots/guide/ucs-preset-module.png)
*Cropped UCS Visualizer Preview Module showing live projectM canvas, LIVE LED + Sliders, transport buttons, and Maximize/Popout.*

Renders real [projectM](#gloss-projectm) OpenGL/DirectX visualizer frames in-app over local WebSocket without touching OBS until [LIVE](#gloss-ob-mode) is enabled.

- **Audio Driver Selection:** Inside [Visualizer Source Settings](#obs-source-modals), point `Curationist Visualizer` at `Curationist Audio` or any OBS scene/mic audio source.

[↑ Back to ToC](#table-of-contents)

---

<a id="chapter-tutorial"></a>
## 5. Interactive Hover Tutorial Bar

*Learn-by-doing lower deck row triggered on 2-second hover dwell over any control.*

<a id="tutorial-bar-overview"></a>
### 5.1 Interactive Hover Tutorial Bar (2s Dwell & Close/Hide)

**Control Type:** Contextual Learn-by-Doing Panel

![Interactive Hover Tutorial Bar above Universal Control Surface](screenshots/guide/tutorial-bar.png)
*Interactive Hover Tutorial Bar appearing directly above the UCS with control identity, walkthrough steps, "Full Guide" button, and discrete × Close/Hide button.*

Designed as the "learn-by-doing" counterpart to the scholarly [Comprehensive User Guide](#ucs-master-help), the **Tutorial Bar** matches the [UCS](#ucs-deck-layout) aesthetic and sits directly above it without blocking your workspace.

- **2-Second Dwell Trigger:** Brief mouse-overs never flash or distract; resting for `2000ms` over any control activates its card.
- **Hover Retention & Auto-Hide:** Moving your pointer onto the Tutorial Bar pauses the auto-hide timer (`750ms`) so you can read comfortably or open the **Full Guide** to that exact control.
- **Discrete Close / Hide (×):** Clicking `×` in the top-right of the Tutorial Bar collapses the bar and turns OFF the [Tutorial LED Toggle](#ucs-master-tutorial).

[↑ Back to ToC](#table-of-contents)

---

<a id="chapter-audio"></a>
## 6. Audio Workspace Controls (Ctrl+1)

*MP3/Audio libraries, folder-tree filtering, virtualized table, multi-playlist staging, and ID3/Cover Art editor.*

<a id="music-libraries"></a>
### 6.1 MP3 Logical Libraries & Recursive Folder Tree Filter

**Control Type:** Dockable Sidebar Panel

![Curationist Audio Workspace cropped view](screenshots/guide/music-workspace.png)
*Curationist Audio Workspace (Ctrl+1) showing Logical Libraries & Folder Tree (left), virtualized MP3 Table & Playlist Staging (center), and ID3 Inspector & Active OBS Playlist (right).*

Separates logical curation libraries from raw disk directories while giving you both views in one panel. See [Managed Storage](#gloss-managed-storage) and [Folder Tree Filter](#gloss-folder-tree).

- **Aggregate vs. Library Scope:** Tracks can belong to logical libraries without duplicating files on disk; deleting from a library keeps the file on disk unless you choose **Delete from Disk**.

[↑ Back to ToC](#table-of-contents)

<a id="music-table-toolbar"></a>
### 6.2 Audio Library Grid, Search, Star Filter, Import & Bulk Actions

**Control Type:** Virtualized Data Table & Toolbar

Built on a virtualized table capable of scrolling thousands of tracks smoothly. Supports multi-select (`Ctrl+Click` / `Shift+Click`), inline 5-star [POPM](#gloss-popm) rating cells, and drag-and-drop directly into [Playlists](#music-playlists).

- **Column Customization:** Column order and widths persist automatically per workspace.
- **Queue Modes:** **Play Now** replaces and starts immediately; **Play Next** inserts right after the active track; **Append** adds to the end of the queue without interrupting playback.

[↑ Back to ToC](#table-of-contents)

<a id="music-playlists"></a>
### 6.3 All Known Playlists & Multi-Playlist Staging

**Control Type:** Playlist Manager & Staging Table

Compatible with [nowPlaylisting](#gloss-nowplaylisting) `saved-playlists.json` schemas alongside native `Curationist Audio` queue publishing.

- **Inline Show-Tags Toggle:** Controls whether an item displays its artist/title text overlay inside OBS.

[↑ Back to ToC](#table-of-contents)

<a id="music-id3-inspector"></a>
### 6.4 ID3 Tag, Cover Art & Lyrics Inspector

**Control Type:** Metadata Editor Panel

![Cropped ID3 Tag and Cover Art Inspector panel](screenshots/guide/music-id3-inspector.png)
*Cropped ID3 Tag & Metadata Inspector showing Cover Art controls, file metrics, 5-star POPM rating, tag inputs, Lyrics editor, and Save Metadata.*

Full read/write [ID3v2](#gloss-id3) inspector supporting [POPM](#gloss-popm) ratings, embedded artwork (used by `Curationist Audio` GPU shaders in OBS), and [SYLT / LRC](#gloss-sylt) lyrics.

- **Batch Save:** When multiple tracks are selected, only fields you intentionally modify are written across the batch.

[↑ Back to ToC](#table-of-contents)

---

<a id="chapter-video"></a>
## 7. Video Workspace Controls (Ctrl+2)

*Zero-copy video clip libraries, playlists, local/OBS preview shuttle, and active OBS video queue.*

<a id="video-libraries"></a>
### 7.1 Video Libraries, Clip Grid & Folder Tree — `Ctrl+2`

**Control Type:** Video Curation Workspace

![Curationist Video Workspace cropped view](screenshots/guide/video-workspace.png)
*Curationist Video Workspace (Ctrl+2) showing Video Libraries, Video Clip Table, Preview & Shuttle panel, and Active OBS Video Playlist.*

Mirrors the Audio Workspace ergonomics for zero-copy video loops played by `Curationist Video` in OBS.

- **Supported Formats:** `MP4`, `MKV`, `WEBM`, `MOV`, `AVI`, and `M4V`.

[↑ Back to ToC](#table-of-contents)

<a id="video-preview-publish"></a>
### 7.2 Video Preview Shuttle & Active OBS Video Playlist

**Control Type:** Workspace Preview & Publish Panel

Provides a large in-workspace monitor alongside the **Active OBS Video Playlist** card so you always see what `Curationist Video` currently holds in memory.

- **Crossfade & Song Sync:** Open the Video Source `Sliders` button to configure [Crossfade / Auto-Fade (-15s to +15s)](#gloss-crossfade) and [Advance on Song Change](#gloss-advance-on-song-change).

[↑ Back to ToC](#table-of-contents)

---

<a id="chapter-visualizer"></a>
## 8. Visualizer Workspace & milkLab IDE Controls (Ctrl+3)

*MilkDrop .milk preset libraries, validator & shader inspector, native projectM preview, and milkLab IDE.*

<a id="preset-libraries"></a>
### 8.1 Preset Libraries, .milk Validator & Shader Inspector — `Ctrl+3`

**Control Type:** Preset Curation & Diagnostics

![Curationist Visualizer Workspace cropped view](screenshots/guide/preset-workspace.png)
*Curationist Visualizer Workspace (Ctrl+3) showing Preset Libraries, live projectM Preview, Validated Preset Table, Shader Inspector, and Active library.json / playlist.dat.*

Automatically inspects every `.milk` preset against [projectM](#gloss-projectm) v4 compatibility rules, tagging repaired items with `REPAIRED` and logging exact repairs.

- **Legacy obSpiltMilk Bridge:** Import and publish [obSpiltMilk](#gloss-obspiltmilk) `library.json` and `playlist.dat` files alongside native `Curationist Visualizer` OBS queue sync.

[↑ Back to ToC](#table-of-contents)

<a id="preset-projectm-preview"></a>
### 8.2 Embedded projectM Preview & Active Preset Playlist

**Control Type:** Native GPU Preview & Queue Panel

Pairs the native `curationist-projectm.exe` renderer with **Active library.json & playlist.dat** queue management.

- **Broadcast Sync:** Supports [Advance on Song Change](#gloss-advance-on-song-change), configurable Soft-Cut transitions (0–30,000 ms), and selectable OBS Audio Driver.

[↑ Back to ToC](#table-of-contents)

<a id="milklab-ide"></a>
### 8.3 Bundled milkLab Preset IDE — `Ctrl+N (New) / Ctrl+E (Edit)`

**Control Type:** Visual Node + Code Preset Studio

![milkLab Preset IDE screenshot](screenshots/guide/milklab-preset-ide.jpg)
*Bundled milkLab Preset IDE showing visual node workflow, wave generator, effect blocks, and live projectM preview.*

The bundled [milkLab Preset IDE](#gloss-milklab) eliminates hand-editing raw MilkDrop equations alone by combining a composable visual workflow with a live equation source editor.

- **Automatic Library Sync:** Edits saved in milkLab emit `curationist:preset-state-changed` back to Curationist immediately—no manual re-import needed.

[↑ Back to ToC](#table-of-contents)

---

<a id="chapter-modals"></a>
## 9. Setup Wizard, Preferences, OBS Source Modals, Log & Status Bar

*OBS plugin deployment, WebSocket connection, per-source shader/crossfade modals, diagnostics, and telemetry bar.*

<a id="setup-wizard"></a>
### 9.1 Welcome & OBS Setup Wizard

**Control Type:** 2-Step Onboarding Modal

![Curationist OBS Setup Wizard modal](screenshots/guide/setup-wizard.png)
*Cropped Welcome & OBS Integration Setup Wizard modal showing Step 1 plugin detection and one-click installation.*

Reopen anytime from `File → OBS Setup & Connection Wizard...` or [Preferences](#preferences-modal). Performs SHA-256 verification against the bundled plugin payload.

- **Installed Sources:** Adds `Curationist Audio`, `Curationist Video`, and `Curationist Visualizer` to OBS Studio’s Add Source (`+`) menu.

[↑ Back to ToC](#table-of-contents)

<a id="preferences-modal"></a>
### 9.2 Preferences Modal (OBS Integration & Managed Storage) — `Ctrl+,`

**Control Type:** Settings Modal

![Curationist Preferences modal cropped screenshot](screenshots/guide/preferences-modal.png)
*Cropped Preferences modal showing OBS WebSocket connection, plugin install status, source bindings, and Managed Storage paths.*

Centralizes [OBS WebSocket](#gloss-obs-websocket) configuration, native plugin maintenance, and [Managed Storage](#gloss-managed-storage) paths.

- **Self-Healing Source Binding:** If you delete and recreate a source in OBS, Preferences and the 3-second poller automatically rebind to the active source UUID.

[↑ Back to ToC](#table-of-contents)

<a id="obs-source-modals"></a>
### 9.3 OBS Source Settings Modals (Audio, Video & Visualizer)

**Control Type:** Per-Source Configuration Dialogs

Control every native C++ OBS plugin property directly inside Curationist without opening OBS source property dialogs.

- **Signed Crossfade Scale (-15s to +15s):** `0s` = hard cut; `+1s..+15s` = overlapping crossfade / GPU cross-dissolve; `-1s..-15s` = sequential fade-out to black/silence before fading in the next item (no overlap).

[↑ Back to ToC](#table-of-contents)

<a id="output-log-panel"></a>
### 9.4 Output & Activity Log Drawer — `Ctrl+` or Ctrl+J`

**Control Type:** Resizable Diagnostic Drawer

![Output and Activity Log drawer cropped screenshot](screenshots/guide/output-log.png)
*Cropped Output & Activity Log drawer showing severity filter pills, search box, disk .log buttons, and timestamped entries.*

Automatically opens whenever an error occurs and persists logs to disk so issues during live broadcasts can be inspected afterward.

- **Clear vs. Disk Preservation:** Clicking the Trash icon clears the on-screen drawer while keeping the persistent `.log` file on disk intact.

[↑ Back to ToC](#table-of-contents)

<a id="status-bar"></a>
### 9.5 Status Bar (DB Telemetry, Log Pill & Publish Action)

**Control Type:** Bottom 24px Status Strip

![Curationist Status Bar cropped screenshot](screenshots/guide/status-bar.png)
*Cropped Status Bar showing SQLite Connected, item counts, activity message, Log button with counts, and Publish/Synced state.*

Provides continuous low-noise verification of database, log, and [Publish](#gloss-publish) synchronization.

- **Context-Aware Sync Pill:** Reflects the active workspace (`saved-playlists.json` for Audio, `Curationist Video` for Video, `obSpiltMilk` for Visualizer).

[↑ Back to ToC](#table-of-contents)

---

<a id="chapter-glossary"></a>
## 10. Glossary

> Every glossary term below places its hyperlinked section references immediately next to the word being defined, **prior** to its definition.

- <a id="gloss-activity-bar"></a>**Activity Bar** ([§1.1 Studio Layout](#layout-overview) · [§3.1–3.4 Activity Bar Controls](#activity-audio)) — The 48px vertical navigation rail on the far left of Curationist used to switch between Audio (`Ctrl+1`), Video (`Ctrl+2`), and Visualizer (`Ctrl+3`) workspaces or open Preferences (`Ctrl+,`).
- <a id="gloss-advance-on-song-change"></a>**Advance on Song Change** ([§7.2 Video Preview & Publish](#video-preview-publish) · [§8.2 Visualizer Preview](#preset-projectm-preview) · [§9.3 OBS Source Modals](#obs-source-modals)) — An OBS source option for `Curationist Video` and `Curationist Visualizer` that automatically transitions to the next clip or `.milk` preset whenever `Curationist Audio` advances to a new track.
- <a id="gloss-amber-lcd"></a>**Amber LCD Summary Module** ([§4.10 Amber LCD Summary](#ucs-amber-lcd) · [§4.1 UCS Deck Layout](#ucs-deck-layout)) — The retro amber backlit 3-row telemetry panel inside the [UCS](#ucs-deck-layout) showing Elapsed/Remaining clocks, low-time (<30s) flash warnings, and `Now ← Next` items for Audio, Video, and Visualizer.
- <a id="gloss-audio-driver"></a>**Audio Driver (Visualizer)** ([§4.12 Visualizer Preview Module](#ucs-preset-module) · [§9.3 OBS Source Modals](#obs-source-modals)) — The OBS audio source or scene mix selected in `Curationist Visualizer` settings (typically `Curationist Audio`) whose live PCM waveform/FFT drives MilkDrop shader reactivity.
- <a id="gloss-crossfade"></a>**Crossfade / Auto-Fade (-15s to +15s)** ([§4.9 UCS Audio Shuttle](#ucs-audio-shuttle) · [§7.2 Video Preview & Publish](#video-preview-publish) · [§9.3 OBS Source Modals](#obs-source-modals)) — Signed transition timing for `Curationist Audio` and `Curationist Video`: `0s` performs a hard cut, positive `+1s..+15s` overlaps outgoing and incoming media, and negative `-1s..-15s` fades completely out before fading the next item in.
- <a id="gloss-milkyway-plugin"></a>**Curationist OBS Plugin Bundle** ([§9.1 Setup Wizard](#setup-wizard) · [§9.2 Preferences Modal](#preferences-modal)) — The native C++ OBS Studio 33+ plugin bundle installed into `%ProgramData%\obs-studio\plugins\curationist` providing `Curationist Audio`, `Curationist Video`, and `Curationist Visualizer` sources (version-locked to Curationist).
- <a id="gloss-detachable-popout"></a>**Detachable Popout (DetachablePortal)** ([§4.8 Performance & Detach](#ucs-master-perf) · [§4.11 Video Preview Module](#ucs-video-module) · [§4.12 Visualizer Preview Module](#ucs-preset-module)) — A secondary Electron child window created via `DetachablePortal` that lets you float the entire UCS, Video monitor, or Visualizer monitor onto another screen without interrupting playback.
- <a id="gloss-dockable-section"></a>**Dockable Section** ([§1.1 Studio Layout](#layout-overview) · [§2.1 Title Bar View Menu](#titlebar-menus)) — A collapsible, reorderable sidebar panel in Audio, Video, or Visualizer workspaces that can move between Left and Right columns or be toggled from the **View** menu.
- <a id="gloss-fade-in-play-all"></a>**Fade-In Play All (6s Sequenced)** ([§4.6 Fade-In Play All Button](#ucs-master-fade-in)) — Master macro button with a Cyan LED that arms all 3 [LIVE](#gloss-ob-mode) channels and fades in Video (3s), Audio (at 1.5s for 1.5s, completing together at 3s), and Visualizer (3s–6s).
- <a id="gloss-fade-out-stop-all"></a>**Fade-Out Stop All (Staged / Immediate)** ([§4.7 Fade-Out Stop All Button](#ucs-master-fade-out)) — Dual-action Master macro button: a single click stages an Amber waiting state to trigger 6s before the current track ends naturally; a 0.5s long-press (or click with ≤6s left) triggers an immediate Crimson 6s sequenced fade-out across Visualizer, Audio, and Video.
- <a id="gloss-folder-tree"></a>**Folder Tree Filter** ([§6.1 MP3 Logical Libraries](#music-libraries) · [§7.1 Video Libraries](#video-libraries)) — Collapsible recursive directory tree inside Library panels showing asset counts per disk folder so you can filter the main table by physical directory structure.
- <a id="gloss-help-led"></a>**Help LED Toggle** ([§4.3 Help LED Toggle](#ucs-master-help) · [§2.1 Help Menu](#titlebar-menus)) — Sky-Blue hardware LED icon button right-aligned in the application Title Bar just left of Minimize (shortcut `F1`) that opens or closes the in-app Comprehensive User Guide and its portable HTML exporter.
- <a id="gloss-id3"></a>**ID3v2 Tags** ([§6.4 ID3 & Cover Art Inspector](#music-id3-inspector)) — Standard metadata frames embedded inside MP3/audio files (Title, Artist, Album, Year, Genre, Track #, Comment, Cover Art, POPM ratings, and lyrics) inspected and written by Curationist.
- <a id="gloss-ob-mode"></a>**LIVE Mode** ([§4.2 Master LIVE Toggle](#ucs-master-module) · [§4.9 UCS Audio Shuttle](#ucs-audio-shuttle) · [§4.11 UCS Video Preview](#ucs-video-module) · [§4.12 UCS Visualizer Preview](#ucs-preset-module)) — Per-channel broadcast mode toggled by a `LIVE` LED button. When ON, shuttle transport and double-clicks drive the live OBS source over WebSocket and mute local preview playback so audio never doubles.
- <a id="gloss-logical-library"></a>**Logical Library** ([§6.1 MP3 Logical Libraries](#music-libraries) · [§7.1 Video Libraries](#video-libraries) · [§8.1 Preset Libraries](#preset-libraries)) — A named collection stored in SQLite that groups tracks, video clips, or presets independently of their physical folders on disk.
- <a id="gloss-managed-storage"></a>**Managed Storage** ([§6.1 MP3 Logical Libraries](#music-libraries) · [§9.2 Preferences Modal](#preferences-modal)) — Dedicated Curationist-managed folders (configured in Preferences) where imported or consolidated audio, video, and `.milk` assets can be copied or moved for self-contained portable curation.
- <a id="gloss-master-ob-toggle"></a>**Master LIVE Toggle** ([§4.2 Master LIVE Toggle](#ucs-master-module) · [§4.1 UCS Deck Layout](#ucs-deck-layout)) — The 3-position vertical switch in the UCS Master Module with an embedded glowing LIVE header. Down (Grey) = ALL OFF, Center (Amber) = MIXED, Up (Emerald-Teal/Amber) = ALL ON across Audio, Video, and Visualizer OBS channels.
- <a id="gloss-milkdrop"></a>**MilkDrop (.milk Preset)** ([§8.1 Preset Libraries & Validator](#preset-libraries) · [§8.3 milkLab Preset IDE](#milklab-ide)) — Plain-text GPU shader & equation preset file format rendered by projectM / MilkDrop to produce audio-reactive real-time visuals.
- <a id="gloss-milklab"></a>**milkLab Preset IDE** ([§8.3 milkLab Preset IDE](#milklab-ide) · [§2.1 File Menu](#titlebar-menus)) — Curationist’s bundled MilkDrop authoring studio (`Ctrl+N` / `Ctrl+E`) offering a node-based visual workflow, live equation linting, live projectM preview, and automatic SQLite library sync.
- <a id="gloss-nowplaylisting"></a>**nowPlaylisting (saved-playlists.json)** ([§6.3 Music Playlists & Staging](#music-playlists) · [§9.5 Status Bar](#status-bar)) — JSON playlist interchange format exported when publishing Audio playlists, ensuring compatibility with the `nowPlaylisting` OBS ecosystem.
- <a id="gloss-obs-studio"></a>**OBS Studio (33.0+)** ([§9.1 Setup Wizard](#setup-wizard) · [§9.2 Preferences Modal](#preferences-modal)) — Open Broadcaster Software host required (version 33.0 or newer, 64-bit) to run Curationist’s native C++ Audio, Video, and Visualizer scene sources.
- <a id="gloss-obs-websocket"></a>**OBS WebSocket v5** ([§9.1 Setup Wizard](#setup-wizard) · [§9.2 Preferences Modal](#preferences-modal)) — OBS Studio’s built-in WebSocket RPC protocol (default `ws://127.0.0.1:4455`) used by Curationist to discover sources, publish queues, poll telemetry, and execute Master transport macros.
- <a id="gloss-obspiltmilk"></a>**obSpiltMilk (library.json / playlist.dat)** ([§8.1 Preset Libraries](#preset-libraries) · [§8.2 Visualizer Queue Panel](#preset-projectm-preview)) — Preset library and sequential playlist interchange format supported by Curationist Visualizer for importing and publishing `.milk` collections.
- <a id="gloss-output-log"></a>**Output & Activity Log** ([§9.4 Output Log Drawer](#output-log-panel) · [§9.5 Status Bar](#status-bar)) — Collapsible diagnostic drawer (`` Ctrl+` `` or `Ctrl+J`) streaming live Info/Warning/Error events and linking directly to the persistent `.log` file on disk.
- <a id="gloss-performance-mode"></a>**Performance Mode** ([§4.8 Performance & Detach](#ucs-master-perf)) — Fullscreen broadcast command layout (toggled from Row 3 of the UCS Master Module; exit with `Esc`) featuring dual large Video + Visualizer monitors above Master, Audio, and Amber LCD controls.
- <a id="gloss-popm"></a>**POPM (Popularimeter Rating)** ([§6.2 Audio Library Grid](#music-table-toolbar) · [§6.4 ID3 Inspector](#music-id3-inspector)) — ID3v2 standard tag frame storing 1–5 star ratings inside MP3 files, synchronized with Curationist’s inline Star Rating column and filter.
- <a id="gloss-projectm"></a>**projectM (v4)** ([§4.12 UCS Visualizer Preview](#ucs-preset-module) · [§8.1 Preset Validator](#preset-libraries) · [§8.2 Embedded projectM Preview](#preset-projectm-preview)) — Open-source cross-platform MilkDrop shader engine bundled via `projectM-4.dll` for both in-app live previewing and OBS `Curationist Visualizer` rendering.
- <a id="gloss-publish"></a>**Publish (Atomic Queue Staging)** ([§2.2 Unpublished Draft Badge](#titlebar-draft-badge) · [§6.3 Music Playlists](#music-playlists) · [§7.2 Video Publish](#video-preview-publish) · [§9.5 Status Bar](#status-bar)) — Writes deduplicated assets and playlist manifests into `%AppData%\Curationist\published` and pushes updated queues to connected OBS sources—keeping local edits isolated as drafts until published.
- <a id="gloss-soft-cut"></a>**Soft-Cut Transition** ([§8.2 Visualizer Preview](#preset-projectm-preview) · [§9.3 OBS Source Modals](#obs-source-modals)) — Configurable blend duration (`0–30,000 ms`) used by `Curationist Visualizer` when morphing smoothly from one `.milk` preset to the next.
- <a id="gloss-sqlite"></a>**SQLite Database** ([§1.1 Studio Layout](#layout-overview) · [§9.5 Status Bar](#status-bar)) — Local embedded database under `%AppData%\curationist` storing all Audio, Video, and Preset libraries, playlists, ratings, validation flags, and application preferences.
- <a id="gloss-sylt"></a>**SYLT / LRC Lyrics** ([§6.4 ID3 & Lyrics Inspector](#music-id3-inspector)) — Time-synchronized lyric formats (ID3v2 `SYLT` frames and `.lrc` timestamps) supported alongside plain unsynced lyrics in the ID3 Inspector.
- <a id="gloss-tutorial-bar"></a>**Tutorial Bar (Interactive Hover Tutorial)** ([§5.1 Interactive Hover Tutorial Bar](#tutorial-bar-overview) · [§4.4 Tutorial LED Toggle](#ucs-master-tutorial)) — Contextual lower deck row positioned directly above the UCS when Tutorial Mode is active; reveals a control’s walkthrough after a 2-second pointer dwell and includes a discrete `×` Close/Hide button that disarms Tutorial Mode.
- <a id="gloss-ucs"></a>**Universal Control Surface (UCS)** ([§4.1 UCS Deck Layout](#ucs-deck-layout) · [§4.2–4.12 UCS Modules](#ucs-master-module)) — The persistent lower transport deck housing the Master Module, Audio Shuttle, Amber LCD Summary, Video Preview, and Preset Visualizer Preview across all workspaces.

[↑ Back to Top](#top)
