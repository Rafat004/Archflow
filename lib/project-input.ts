import { projectRoomId } from "@/lib/project-room-id";

export async function readProjectInput(request: Request, mode: "create" | "rename") {
  try {
    const body = await request.text();
    const data: unknown = body === "" ? {} : JSON.parse(body);
    if (typeof data !== "object" || data === null || Array.isArray(data)) return null;

    const value = "name" in data ? data.name : mode === "create" ? "Untitled Project" : null;
    if (typeof value !== "string" || !value.trim()) return null;
    const name = value.trim();
    if (mode === "rename" || !("suffix" in data)) return { name };
    if (typeof data.suffix !== "string" || !/^[a-f0-9]{12}$/.test(data.suffix)) return null;
    const id = projectRoomId(name, data.suffix);
    return id ? { name, id } : null;
  } catch {
    return null;
  }
}
