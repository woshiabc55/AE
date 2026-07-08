import { getDB } from "./database";
import type { ProjectRecord } from "@/types";

const STORE = "projects";

export async function listProjects(): Promise<ProjectRecord[]> {
  const db = await getDB();
  const all = (await db.getAllFromIndex(STORE, "by_updatedAt")) as ProjectRecord[];
  // 按 updatedAt 倒序
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getProject(id: string): Promise<ProjectRecord | undefined> {
  const db = await getDB();
  return (await db.get(STORE, id)) as ProjectRecord | undefined;
}

export async function saveProject(record: ProjectRecord): Promise<void> {
  const db = await getDB();
  await db.put(STORE, record);
}

export async function deleteProject(id: string): Promise<void> {
  const db = await getDB();
  await db.delete(STORE, id);
}
