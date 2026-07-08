import { create } from "zustand";
import type { Project, CodeFile, ProjectExport } from "@/types";
import {
  db,
  createProject as dbCreate,
  loadProjectData,
  saveGraph,
  saveFile,
  deleteProject as dbDelete,
  uid,
} from "@/db/database";

interface ProjectState {
  projects: Project[];
  current: Project | null;
  files: CodeFile[];
  activeFileId: string | null;
  loading: boolean;

  loadAll: () => Promise<void>;
  create: (name: string, description?: string) => Promise<Project>;
  remove: (id: string) => Promise<void>;
  open: (id: string) => Promise<void>;
  updateCurrent: (patch: Partial<Project>) => Promise<void>;
  setActiveFile: (id: string) => void;
  patchActiveFile: (content: string) => Promise<void>;
  exportProject: (id: string) => Promise<ProjectExport | null>;
  importProject: (data: ProjectExport) => Promise<Project | null>;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  current: null,
  files: [],
  activeFileId: null,
  loading: false,

  loadAll: async () => {
    set({ loading: true });
    const projects = await db.projects.orderBy("updatedAt").reverse().toArray();
    set({ projects, loading: false });
  },

  create: async (name, description) => {
    const project = await dbCreate(name, description);
    set((s) => ({ projects: [project, ...s.projects] }));
    return project;
  },

  remove: async (id) => {
    await dbDelete(id);
    set((s) => ({
      projects: s.projects.filter((p) => p.id !== id),
      current: s.current?.id === id ? null : s.current,
    }));
  },

  open: async (id) => {
    const { project, files } = await loadProjectData(id);
    if (!project) return;
    set({
      current: project,
      files,
      activeFileId: files[0]?.id ?? null,
    });
  },

  updateCurrent: async (patch) => {
    const cur = get().current;
    if (!cur) return;
    const next = { ...cur, ...patch, updatedAt: Date.now() };
    await db.projects.put(next);
    set({
      current: next,
      projects: get()
        .projects.map((p) => (p.id === next.id ? next : p))
        .sort((a, b) => b.updatedAt - a.updatedAt),
    });
  },

  setActiveFile: (id) => set({ activeFileId: id }),

  patchActiveFile: async (content) => {
    const { files, activeFileId } = get();
    const file = files.find((f) => f.id === activeFileId);
    if (!file) return;
    const next = { ...file, content };
    await saveFile(next);
    set({ files: get().files.map((f) => (f.id === file.id ? next : f)) });
  },

  exportProject: async (id) => {
    const { project, files, nodes, edges } = await loadProjectData(id);
    if (!project) return null;
    return {
      project,
      files,
      nodes: nodes.map(({ projectId: _pid, ...n }) => n) as ProjectExport["nodes"],
      edges: edges.map(({ projectId: _pid, ...e }) => e) as ProjectExport["edges"],
    };
  },

  importProject: async (data) => {
    const newId = uid("p");
    const now = Date.now();
    const project: Project = {
      ...data.project,
      id: newId,
      createdAt: now,
      updatedAt: now,
    };
    const files = data.files.map((f) => ({
      ...f,
      id: uid("f"),
      projectId: newId,
    }));
    const nodes = data.nodes.map((n) => ({
      ...n,
      id: uid("n"),
      projectId: newId,
    }));
    const edges = data.edges.map((e) => ({
      ...e,
      id: uid("e"),
      projectId: newId,
    }));
    await db.transaction(
      "rw",
      db.projects,
      db.codeFiles,
      db.nodes,
      db.edges,
      async () => {
        await db.projects.add(project);
        await db.codeFiles.bulkAdd(files);
        await db.nodes.bulkAdd(nodes as never);
        await db.edges.bulkAdd(edges as never);
      }
    );
    await get().loadAll();
    return project;
  },
}));

/** 持久化当前蓝图到 IndexedDB */
export async function persistGraph(
  projectId: string,
  nodes: unknown[],
  edges: unknown[]
) {
  await saveGraph(
    projectId,
    nodes as never,
    edges as never
  );
}
