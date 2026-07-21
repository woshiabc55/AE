import { create } from "zustand";
import type {
  AILevels,
  AnimatronicId,
  AnimatronicState,
  GameSession,
  GamePhase,
} from "@/types";
import { PATHS } from "@/data/paths";
import { getNightAI } from "@/data/nights";

function makeAnimatronic(
  id: AnimatronicId,
  aiLevel: number,
): AnimatronicState {
  const path = PATHS[id];
  return {
    id,
    aiLevel,
    location: path[0],
    pathIndex: 0,
    isAtDoor: false,
    isAttacking: false,
    moveCooldown: 3000 + Math.random() * 2000,
    coveStage: id === "foxy" ? 0 : 0,
    isSprinting: false,
  };
}

export function createSession(night: number, ai?: AILevels): GameSession {
  const levels = ai ?? getNightAI(night);
  return {
    night,
    hour: 0,
    phase: "nightIntro",
    animatronics: {
      teddy: makeAnimatronic("teddy", levels.teddy),
      bunny: makeAnimatronic("bunny", levels.bunny),
      chickie: makeAnimatronic("chickie", levels.chickie),
      foxy: makeAnimatronic("foxy", levels.foxy),
    },
    office: {
      leftDoorClosed: false,
      rightDoorClosed: false,
      leftLightOn: false,
      rightLightOn: false,
      monitorUp: false,
    },
    power: { percent: 100, outage: false, usageLevel: 1 },
    currentCamera: "1A",
    phoneCallIndex: 0,
    outageTimer: 0,
    jumpscareBy: null,
  };
}

interface GameStore {
  session: GameSession | null;
  isCustom: boolean;
  // 引擎每帧推送的快照
  setSession: (updater: (s: GameSession) => GameSession) => void;
  startNight: (night: number, custom?: AILevels) => void;
  setPhase: (phase: GamePhase) => void;
  // 玩家操作
  toggleDoor: (side: "left" | "right") => void;
  toggleLight: (side: "left" | "right") => void;
  toggleMonitor: () => void;
  setCamera: (camId: string) => void;
  advancePhoneCall: () => void;
  clearSession: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  session: null,
  isCustom: false,

  setSession: (updater) =>
    set((state) =>
      state.session ? { session: updater(state.session) } : state,
    ),

  startNight: (night, custom) => {
    const session = custom
      ? createSession(night, custom)
      : createSession(night);
    set({ session, isCustom: !!custom });
  },

  setPhase: (phase) =>
    set((state) =>
      state.session ? { session: { ...state.session, phase } } : state,
    ),

  toggleDoor: (side) => {
    const { session } = get();
    if (!session || session.phase !== "playing") return;
    const office = { ...session.office };
    if (side === "left") office.leftDoorClosed = !office.leftDoorClosed;
    else office.rightDoorClosed = !office.rightDoorClosed;
    set({ session: { ...session, office } });
  },

  toggleLight: (side) => {
    const { session } = get();
    if (!session || session.phase !== "playing" || session.power.outage) return;
    const office = { ...session.office };
    // 门灯互斥且短暂，这里直接切换
    if (side === "left") {
      office.leftLightOn = !office.leftLightOn;
      office.rightLightOn = false;
    } else {
      office.rightLightOn = !office.rightLightOn;
      office.leftLightOn = false;
    }
    set({ session: { ...session, office } });
  },

  toggleMonitor: () => {
    const { session } = get();
    if (!session || session.phase !== "playing" || session.power.outage) return;
    const office = { ...session.office, monitorUp: !session.office.monitorUp };
    office.leftLightOn = false;
    office.rightLightOn = false;
    set({ session: { ...session, office } });
  },

  setCamera: (camId) => {
    const { session } = get();
    if (!session) return;
    set({ session: { ...session, currentCamera: camId } });
  },

  advancePhoneCall: () => {
    const { session } = get();
    if (!session) return;
    set({
      session: {
        ...session,
        phoneCallIndex: session.phoneCallIndex + 1,
      },
    });
  },

  clearSession: () => set({ session: null, isCustom: false }),
}));
