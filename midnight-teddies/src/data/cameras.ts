import type { CameraDef } from "@/types";

// 8 个监控摄像头，致敬 FNAF1 布局
export const CAMERAS: CameraDef[] = [
  { id: "1A", name: "舞台", location: "stage", hasStatic: true, viewAngle: "wide" },
  { id: "1B", name: "就餐区", location: "dining", hasStatic: true, viewAngle: "wide" },
  { id: "2A", name: "西厅", location: "westHall", hasStatic: true, viewAngle: "hall" },
  { id: "2B", name: "西厅角", location: "westCorner", hasStatic: true, viewAngle: "corner" },
  { id: "3", name: "海盗窟", location: "pirateCove", hasStatic: true, viewAngle: "cove" },
  { id: "4A", name: "东厅", location: "eastHall", hasStatic: true, viewAngle: "hall" },
  { id: "4B", name: "东厅角", location: "eastCorner", hasStatic: true, viewAngle: "corner" },
  { id: "5", name: "后台", location: "backstage", hasStatic: true, viewAngle: "wide" },
  { id: "6", name: "厨房", location: "kitchen", hasStatic: true, viewAngle: "wide" },
  { id: "7", name: "洗手间", location: "restrooms", hasStatic: true, viewAngle: "wide" },
];

export const CAMERA_MAP: Record<string, CameraDef> = Object.fromEntries(
  CAMERAS.map((c) => [c.id, c]),
);

export function cameraForLocation(loc: string): string | null {
  const cam = CAMERAS.find((c) => c.location === loc);
  return cam ? cam.id : null;
}
