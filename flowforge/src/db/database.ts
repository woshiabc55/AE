import Dexie, { type Table } from "dexie";
import type { Project, CodeFile, FlowNode, FlowEdge } from "@/types";

/** Dexie IndexedDB 封装 */
class FlowForgeDB extends Dexie {
  projects!: Table<Project, string>;
  codeFiles!: Table<CodeFile, string>;
  nodes!: Table<FlowNode & { projectId: string }, string>;
  edges!: Table<FlowEdge & { projectId: string }, string>;

  constructor() {
    super("flowforge");
    this.version(1).stores({
      projects: "id, name, updatedAt",
      codeFiles: "id, projectId, name",
      nodes: "id, projectId",
      edges: "id, projectId, source, target",
    });
  }
}

export const db = new FlowForgeDB();

/** 生成短 ID */
export function uid(prefix = "n"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now()
    .toString(36)
    .slice(-3)}`;
}

/** 创建新项目并写入默认数据 */
export async function createProject(
  name: string,
  description = ""
): Promise<Project> {
  const now = Date.now();
  const project: Project = {
    id: uid("p"),
    name: name.trim() || "未命名项目",
    description,
    createdAt: now,
    updatedAt: now,
  };
  const file: CodeFile = {
    id: uid("f"),
    projectId: project.id,
    name: "main.js",
    language: "javascript",
    content: "// FlowForge 自动生成\n// 在右侧蓝图或下方 AI 输入栏开始构建流程\n",
  };
  await db.projects.add(project);
  await db.codeFiles.add(file);
  return project;
}

/** 载入项目全部数据 */
export async function loadProjectData(projectId: string) {
  const [project, files, nodes, edges] = await Promise.all([
    db.projects.get(projectId),
    db.codeFiles.where("projectId").equals(projectId).toArray(),
    db.nodes.where("projectId").equals(projectId).toArray(),
    db.edges.where("projectId").equals(projectId).toArray(),
  ]);
  return { project, files, nodes, edges };
}

/** 持久化节点与连线 */
export async function saveGraph(
  projectId: string,
  nodes: FlowNode[],
  edges: FlowEdge[]
) {
  await db.transaction("rw", db.nodes, db.edges, db.projects, async () => {
    await db.nodes.where("projectId").equals(projectId).delete();
    await db.edges.where("projectId").equals(projectId).delete();
    await db.nodes.bulkAdd(
      nodes.map((n) => ({ ...n, projectId }))
    );
    await db.edges.bulkAdd(
      edges.map((e) => ({ ...e, projectId }))
    );
    await db.projects.update(projectId, { updatedAt: Date.now() });
  });
}

export async function saveFile(file: CodeFile) {
  await db.codeFiles.put(file);
}

export async function deleteProject(projectId: string) {
  await db.transaction(
    "rw",
    db.projects,
    db.codeFiles,
    db.nodes,
    db.edges,
    async () => {
      await db.projects.delete(projectId);
      await db.codeFiles.where("projectId").equals(projectId).delete();
      await db.nodes.where("projectId").equals(projectId).delete();
      await db.edges.where("projectId").equals(projectId).delete();
    }
  );
}
