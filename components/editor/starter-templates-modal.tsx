import { LayoutTemplate } from "lucide-react";
import { useState } from "react";

import { CanvasShapeSurface } from "@/components/editor/canvas-shape";
import { CANVAS_TEMPLATES, type CanvasTemplate } from "@/components/editor/starter-templates";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CANVAS_SHAPES, NODE_COLORS } from "@/types/canvas";

function TemplatePreview({ nodes, edges }: CanvasTemplate) {
  const viewport = { width: 320, height: 128 };
  const padding = 10;
  const boxes = nodes.map((node) => {
    const preset = CANVAS_SHAPES[node.data.shape];
    const width = node.width ?? preset.width;
    const height = node.height ?? preset.height;
    return {
      node, width, height,
      x: node.position.x - width * (node.origin?.[0] ?? 0),
      y: node.position.y - height * (node.origin?.[1] ?? 0),
    };
  });
  const minX = Math.min(...boxes.map(({ x }) => x));
  const minY = Math.min(...boxes.map(({ y }) => y));
  const boundsWidth = Math.max(...boxes.map(({ x, width }) => x + width)) - minX;
  const boundsHeight = Math.max(...boxes.map(({ y, height }) => y + height)) - minY;
  const scale = Math.min((viewport.width - 2 * padding) / boundsWidth, (viewport.height - 2 * padding) / boundsHeight);
  const offsetX = (viewport.width - boundsWidth * scale) / 2;
  const offsetY = (viewport.height - boundsHeight * scale) / 2;
  const previewNodes = boxes.map(({ node, x, y, width, height }) => ({
    node,
    x: offsetX + (x - minX) * scale,
    y: offsetY + (y - minY) * scale,
    width: width * scale,
    height: height * scale,
  }));
  const byId = new Map(previewNodes.map((box) => [box.node.id, box]));

  return (
    <div aria-hidden="true" className="relative aspect-[5/2] overflow-hidden rounded-xl border border-surface-border bg-base">
      <svg className="absolute inset-0 size-full" viewBox="0 0 320 128" preserveAspectRatio="none">
        {edges.map((edge) => {
          const source = byId.get(edge.source);
          const target = byId.get(edge.target);
          if (!source || !target) return null;
          return <line key={edge.id} x1={source.x + source.width / 2} y1={source.y + source.height / 2} x2={target.x + target.width / 2} y2={target.y + target.height / 2} stroke="var(--text-muted)" strokeWidth={1} />;
        })}
      </svg>
      {previewNodes.map(({ node, x, y, width, height }) => {
        const color = NODE_COLORS[node.data.color];
        return (
          <div
            key={node.id}
            className="absolute grid place-items-center overflow-hidden text-center text-[8px] leading-none"
            style={{ left: `${100 * x / viewport.width}%`, top: `${100 * y / viewport.height}%`, width: `${100 * width / viewport.width}%`, height: `${100 * height / viewport.height}%`, color: color.text }}
          >
            <CanvasShapeSurface shape={node.data.shape} fill={color.fill} />
            <span className="relative max-w-[80%]">{node.data.label}</span>
          </div>
        );
      })}
    </div>
  );
}

export function StarterTemplatesModal({ onImport }: { onImport: (template: CanvasTemplate) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="lift-button lift-button-neutral absolute top-4 left-4 z-[6] h-9 rounded-xl px-3">
          <LayoutTemplate aria-hidden="true" />
          Starter templates
        </Button>
      </DialogTrigger>
      <DialogContent className="glass-panel max-h-[min(90dvh,44rem)] grid-rows-[auto_minmax(0,1fr)] rounded-3xl motion-reduce:animate-none sm:max-w-3xl">
        <DialogHeader className="pr-6">
          <DialogTitle>Starter templates</DialogTitle>
          <DialogDescription>Add a prebuilt diagram to this canvas.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-3 overflow-y-auto p-1 sm:grid-cols-2">
          {CANVAS_TEMPLATES.map((template) => (
            <article key={template.id} className="grid content-start gap-3 rounded-2xl border border-surface-border bg-surface p-3">
              <TemplatePreview {...template} />
              <div className="space-y-1">
                <h3 className="font-semibold">{template.name}</h3>
                <p className="text-xs text-copy-secondary">{template.description}</p>
              </div>
              <Button type="button" variant="outline" size="sm" aria-label={`Import ${template.name}`} onClick={() => {
                onImport(template);
                setOpen(false);
              }}>
                Import
              </Button>
            </article>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
