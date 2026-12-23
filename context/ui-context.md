# UI Context

## Theme

Archflow uses a dark plum theme with frosted floating panels, lime primary actions, and lavender AI actions. Primary buttons use a raised shadow and press into it on activation. Focus rings remain visible on interactive controls.

Define colors as CSS custom properties in [globals.css](../app/globals.css) and map them to Tailwind tokens with `@theme inline`. Components should use those tokens and avoid hardcoded hex values and raw Tailwind palette classes such as `zinc-*`.

| Role | CSS Variable | Hex / Value |
| --- | --- | --- |
| Page background | `--bg-base` | `#100e1a` |
| Surface | `--bg-surface` | `#191527` |
| Elevated surface | `--bg-elevated` | `#251e37` |
| Subtle surface | `--bg-subtle` | `#302641` |
| Default border | `--border-default` | `#3d3351` |
| Subtle border | `--border-subtle` | `#514265` |
| Primary text | `--text-primary` | `#faf5ff` |
| Secondary text | `--text-secondary` | `#cfc5df` |
| Muted text | `--text-muted` | `#a79bb9` |
| Faint text | `--text-faint` | `#776984` |
| Brand accent | `--accent-primary` | `#d5fa79` (lime) |
| Brand dim | `--accent-primary-dim` | `rgb(213 250 121 / 13%)` |
| AI accent | `--accent-ai` | `#7354e8` (violet) |
| AI text and actions | `--accent-ai-text` | `#c1adff` (lavender) |
| Secondary accent | `--accent-peach` | `#ffb295` |
| Error | `--state-error` | `#ff818f` |
| Success | `--state-success` | `#34d399` |
| Warning | `--state-warning` | `#fbbf24` |

Use the mapped Tailwind utilities, such as `bg-base`, `bg-surface`, `text-copy-primary`, `border-surface-border`, `text-brand`, and `bg-accent-dim`.

## Typography

| Role | Font | CSS Variable |
| --- | --- | --- |
| Display headings and primary buttons | Nunito | `--font-nunito` |
| UI text | Geist Sans | `--font-geist-sans` |
| Code and monospace text | Geist Mono | `--font-geist-mono` |

Load fonts with `next/font/google` and apply their CSS variables to the `<html>` element. Use Geist Sans for body text and heavy Nunito weights for headings and primary actions.

## Border Radius

Use smaller radii for inner elements and larger radii for outer containers.

| Context | Class |
| --- | --- |
| Inline and small UI | `rounded-xl` |
| Cards and panels | `rounded-2xl` |
| Modals and overlays | `rounded-3xl` |

## Editor Home and Motion

The editor home offers a New Project action, an animated example architecture, and direct links to owned and shared projects. The project drawer also provides rename and delete actions for owned projects.

Use brief entrance animations, panel slides, and button press feedback. Honor `prefers-reduced-motion` for decorative movement.

## Canvas

The shape panel floats at the bottom center of the canvas. Users can drag a preset onto the canvas or activate its button to place it at the viewport center. Each preset displays its own outline. A translucent preview follows the cursor during a drag. Selected nodes use the brand accent for their borders.

Selected nodes show resize handles and a color toolbar. Double-click a node label to edit it in place. The control bar above the shape panel provides zoom, fit view, undo, and redo.

Place participant avatars in the canvas top-right corner. Show the Clerk account button beside the collaborator stack and render remote cursors in each participant's color. Activate Save in the workspace navbar to write a snapshot and see its status. The AI Workspace opens as a floating panel on the right.

Submit a design prompt from the AI Architect tab. The room chat shows the sender, timestamp, and content of each message. During a design run, a status strip appears above the disabled composer. The canvas shows the latest design status and lets collaborators expand the activity history. The agent appears in the participant stack and shows a labeled cursor while processing the design.

The Specs tab generates a Markdown specification from the active canvas and recent architecture chat. It shows the generation status and lists saved specs by filename and creation date. Open a spec in the keyboard-accessible Markdown preview or download it from the list or preview.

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
