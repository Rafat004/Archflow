Replace the default canvas edges with custom edges that feel easier to follow, easier to click, and support inline labels.

## Implementation

1. Add connection handles to every node.
   - place handles on the top, right, bottom, and left sides
   - users should be able to connect from any handle to any other handle
   - keep the handles subtle: small white dots with a dark border
   - hide them by default and fade them in when hovering the node

2. Add a default style for new edges.
   - use a light stroke with rounded ends
   - add an arrowhead at the end of each edge
   - make new connections use the custom canvas edge renderer

3. Create the custom edge renderer.
   - use clean right-angle routing
   - keep edges slightly dimmed at rest
   - brighten edges when hovered or selected
   - make edges easier to hover and click without increasing the visible line thickness

4. Add inline edge label editing.
   - double-click an edge to edit its label
   - use React Flow's `EdgeLabelRenderer` and the path midpoint coordinates from `getSmoothStepPath` to position the label — do not calculate midpoint position manually
   - use an input that grows with the label text
   - commit changes on blur or `Enter` and cancel on `Escape`
   - prevent label editing interactions from dragging or panning the canvas

5. Keep all edge and label updates connected to the existing collaborative canvas state.

## Scope Limits

- don't change node shape rendering, resizing, or label editing
- don't change the shape panel or drag preview
- don't add custom edge routing algorithms beyond `getSmoothStepPath`
- don't add server calls

## Check When Done

- [x] Every node shows subtle top, right, bottom, and left handles on hover.
- [x] Users can connect from any handle to any other handle.
- [x] New edges use the default style with an arrowhead and the custom edge renderer.
- [x] Edges brighten on hover/selection and have a larger invisible hit target.
- [x] Double-clicking an edge opens an inline label input positioned at the `getSmoothStepPath` midpoint.
- [x] `npm run build` passes without type errors.
