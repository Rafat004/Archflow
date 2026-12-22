# UI Context

## Theme

Archflow uses a dark-only theme with near-black backgrounds, layered surfaces, and vivid accents for interactive elements.

Define colors as CSS custom properties in [globals.css](../app/globals.css) and map them to Tailwind tokens with `@theme inline`. Components should use those tokens and avoid hardcoded hex values and raw Tailwind palette classes such as `zinc-*`.

| Role | CSS Variable | Hex / Value |
| --- | --- | --- |
| Page background | `--bg-base` | `#080809` |
| Surface | `--bg-surface` | `#111114` |
| Elevated surface | `--bg-elevated` | `#18181c` |
| Subtle surface | `--bg-subtle` | `#1e1e23` |
| Default border | `--border-default` | `#2a2a30` |
| Subtle border | `--border-subtle` | `#3a3a42` |
| Primary text | `--text-primary` | `#f0f0f4` |
| Secondary text | `--text-secondary` | `#c0c0cc` |
| Muted text | `--text-muted` | `#808090` |
| Faint text | `--text-faint` | `#505060` |
| Brand accent | `--accent-primary` | `#00c8d4` (cyan) |
| Brand dim | `--accent-primary-dim` | `rgba(0, 200, 212, 0.12)` |
| AI accent | `--accent-ai` | `#6457f9` (indigo-purple) |
| AI text | `--accent-ai-text` | `#8b82ff` |
| Error | `--state-error` | `#ff4d4f` |
| Success | `--state-success` | `#34d399` |
| Warning | `--state-warning` | `#fbbf24` |

Use the mapped Tailwind utilities, such as `bg-base`, `bg-surface`, `text-copy-primary`, `border-surface-border`, `text-brand`, and `bg-accent-dim`.

## Typography

| Role | Font | CSS Variable |
| --- | --- | --- |
| UI text | Geist Sans | `--font-geist-sans` |
| Code and monospace text | Geist Mono | `--font-geist-mono` |

Load both fonts with `next/font/google` and apply their CSS variables to the `<html>` element. Use Geist Sans for the base body font with `antialiased`.

## Border Radius

Use smaller radii for inner elements and larger radii for outer containers.

| Context | Class |
| --- | --- |
| Inline and small UI | `rounded-xl` |
| Cards and panels | `rounded-2xl` |
| Modals and overlays | `rounded-3xl` |

## Canvas

The shape panel floats at the bottom center of the canvas. Users can drag a preset onto the canvas or activate its button to place it at the viewport center. Each preset displays its own outline. A translucent preview follows the cursor during a drag. Selected nodes use the brand accent for their borders.

Selected nodes show resize handles and a color toolbar. Double-click a node label to edit it in place. The control bar above the shape panel provides zoom, fit view, undo, and redo.

Place participant avatars in the canvas top-right corner. Show the Clerk account button beside the collaborator stack and render remote cursors in each participant's color. Activate Save in the workspace navbar to write a snapshot and see its status. The AI Workspace opens as a floating panel on the right.

Submit a design prompt from the AI Architect tab. The room chat shows the sender, timestamp, and content of each message. During a design run, a status strip appears above the disabled composer. The canvas shows the latest design status and lets collaborators expand the activity history. The agent appears in the participant stack and shows a labeled cursor while processing the design.

### Node Color Palette

Define these eight pairs as `NODE_COLORS` in `types/canvas.ts`. Each pair combines a dark node fill with contrasting text for readability on the dark canvas.

| Node fill | Text color | Character |
| --- | --- | --- |
| `#1F1F1F` | `#EDEDED` | Neutral dark (default) |
| `#10233D` | `#52A8FF` | Blue |
| `#2E1938` | `#BF7AF0` | Purple |
| `#331B00` | `#FF990A` | Orange |
| `#3C1618` | `#FF6166` | Red |
| `#3A1726` | `#F75F8F` | Pink |
| `#0F2E18` | `#62C073` | Green |
| `#062822` | `#0AC7B4` | Teal |

### Edge Style

Use right-angle paths with rounded stroke ends and arrow markers. The default edge color is `#f8fafc`. Keep the visible stroke thin and provide a wider hit area for selection. Double-click an edge to edit its label at the path midpoint.
