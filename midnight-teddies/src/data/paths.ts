import type { CharacterInfo, LocationId } from "@/types";

// 各玩偶固定移动路径（致敬 FNAF1，终点为办公室门口）
// Teddy（熊）从舞台经东厅到右门
const TEDDY_PATH: LocationId[] = [
  "stage",
  "dining",
  "restrooms",
  "kitchen",
  "eastHall",
  "eastCorner",
  "rightDoor",
];

// Bunny（兔）从舞台经西厅到左门
const BUNNY_PATH: LocationId[] = [
  "stage",
  "dining",
  "backstage",
  "westHall",
  "westCorner",
  "leftDoor",
];

// Chickie（鸡）从舞台经东厅到右门（与 Teddy 路径重叠）
const CHICKIE_PATH: LocationId[] = [
  "stage",
  "dining",
  "restrooms",
  "kitchen",
  "eastHall",
  "eastCorner",
  "rightDoor",
];

// Foxy（狐）从海盗窟冲刺西厅到左门
const FOXY_PATH: LocationId[] = [
  "pirateCove",
  "westHall",
  "leftDoor",
];

export const PATHS: Record<string, LocationId[]> = {
  teddy: TEDDY_PATH,
  bunny: BUNNY_PATH,
  chickie: CHICKIE_PATH,
  foxy: FOXY_PATH,
};

export const CHARACTERS: CharacterInfo[] = [
  {
    id: "teddy",
    name: "泰迪先生",
    nameEn: "Mr. Teddy",
    color: "#8b5a2b",
    species: "棕熊",
    role: "工坊吉祥物 / 主唱",
    description:
      "工坊的招牌玩偶，白天抱着麦克风为孩子们唱歌。夜里他几乎不动声色地沿东厅逼近，喜欢在黑暗中低声发笑。电力耗尽时，他必定从左门出现，伴随八音盒旋律。",
    attackSide: "right",
    path: TEDDY_PATH,
  },
  {
    id: "bunny",
    name: "邦尼兔",
    nameEn: "Bunny",
    color: "#6a4c93",
    species: "兔子",
    role: "吉他手",
    description:
      "紫色长耳吉他手，是夜里最活跃的玩偶之一。他沿西厅直奔左门，常在后台出没。听到脚步声就该立刻开左门灯确认他的位置。",
    attackSide: "left",
    path: BUNNY_PATH,
  },
  {
    id: "chickie",
    name: "小叽",
    nameEn: "Chickie",
    color: "#ffb627",
    species: "小鸡",
    role: "后备歌手 / 捧蛋糕",
    description:
      "黄色小鸡玩偶，胸前围着「LET'S PARTY」围嘴，手里端着纸杯蛋糕。她与泰迪走同一条东厅路线攻击右门。厨房里常听到她弄翻锅碗的声响。",
    attackSide: "right",
    path: CHICKIE_PATH,
  },
  {
    id: "foxy",
    name: "海盗狐",
    nameEn: "Foxy",
    color: "#7a3b1d",
    species: "狐狸",
    role: "海盗窟驻场（已停用）",
    description:
      "暗红色的破损狐狸玩偶，右手是铁钩，骨架多处外露。他藏在海盗窟的幕布后，若你长时间不查看他，他就会冲出幕布沿西厅飞奔撞门，每次撞门都会猛扣电力。",
    attackSide: "left-sprint",
    path: FOXY_PATH,
  },
];

export const CHARACTER_MAP: Record<string, CharacterInfo> = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, c]),
);
