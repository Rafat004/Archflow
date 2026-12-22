import { CANVAS_SHAPES, type CanvasEdge, type CanvasNode, type CanvasNodeData } from "@/types/canvas";

export interface CanvasTemplate {
  id: string;
  name: string;
  description: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
}

function templateNode(
  id: string,
  label: string,
  x: number,
  y: number,
  shape: CanvasNodeData["shape"] = "rectangle",
  color: CanvasNodeData["color"] = "blue",
): CanvasNode {
  return {
    id,
    type: "canvasNode",
    position: { x, y },
    ...CANVAS_SHAPES[shape],
    data: { label, shape, color },
  };
}

function templateEdge(source: string, target: string): CanvasEdge {
  return { id: `${source}-${target}`, type: "canvasEdge", source, target, sourceHandle: "right", targetHandle: "left" };
}

export const CANVAS_TEMPLATES: CanvasTemplate[] = [
  {
    id: "microservices",
    name: "Microservices",
    description: "An API gateway routes requests to two services, with a database for orders.",
    nodes: [
      templateNode("gateway", "API Gateway", 0, 90, "hexagon", "purple"),
      templateNode("orders", "Orders", 240, 0),
      templateNode("accounts", "Accounts", 240, 180, "rectangle", "teal"),
      templateNode("database", "Orders DB", 490, 0, "cylinder", "green"),
    ],
    edges: [templateEdge("gateway", "orders"), templateEdge("gateway", "accounts"), templateEdge("orders", "database")],
  },
  {
    id: "ci-cd",
    name: "CI/CD pipeline",
    description: "Build a commit, test the artifact, and deploy the approved release.",
    nodes: [
      templateNode("commit", "Commit", 0, 32, "pill", "teal"),
      templateNode("build", "Build", 220, 22),
      templateNode("tests", "Tests pass?", 440, 0, "diamond", "orange"),
      templateNode("deploy", "Deploy", 680, 32, "pill", "green"),
    ],
    edges: [templateEdge("commit", "build"), templateEdge("build", "tests"), templateEdge("tests", "deploy")],
  },
  {
    id: "event-driven",
    name: "Event-driven system",
    description: "Publish events to a broker and process them in independent consumers.",
    nodes: [
      templateNode("publisher", "Publisher", 0, 82, "rectangle", "blue"),
      templateNode("broker", "Event Broker", 230, 64, "cylinder", "purple"),
      templateNode("analytics", "Analytics", 450, 0, "rectangle", "teal"),
      templateNode("notifications", "Notifications", 450, 168, "rectangle", "pink"),
    ],
    edges: [templateEdge("publisher", "broker"), templateEdge("broker", "analytics"), templateEdge("broker", "notifications")],
  },
];
