import type { LocationId } from "@/types";

// 房间背景：CSS 程序化场景，每个房间独立氛围
// 透视地板 + 后墙 + 房间特征道具
export default function RoomScene({ location }: { location: LocationId }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      {/* 透视地板 */}
      <div
        className="absolute inset-x-0 bottom-0 h-[55%]"
        style={{
          background:
            "linear-gradient(180deg, #0c0c12 0%, #16131c 40%, #1d1825 100%)",
          transform: "perspective(380px) rotateX(58deg)",
          transformOrigin: "bottom",
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0 2px, transparent 2px 64px), repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0 2px, transparent 2px 48px)",
        }}
      />
      {/* 后墙 */}
      <div
        className="absolute inset-x-0 top-0 h-[48%]"
        style={{
          background:
            "linear-gradient(180deg, #06060a 0%, #0e0c14 80%, #0a0810 100%)",
        }}
      />
      {/* 天花板线 */}
      <div className="absolute top-[46%] inset-x-0 h-px bg-amber/10" />
      <RoomProps location={location} />
      {/* 全局暗角 */}
      <div className="vignette" />
    </div>
  );
}

function RoomProps({ location }: { location: LocationId }) {
  switch (location) {
    case "stage":
      return (
        <>
          {/* 紫色聚光灯锥 */}
          <div
            className="absolute left-1/2 top-0 -translate-x-1/2 w-[60%] h-[55%] opacity-30"
            style={{
              background:
                "radial-gradient(ellipse at top, rgba(106,76,147,0.5), transparent 70%)",
            }}
          />
          {/* 舞台台面 */}
          <div className="absolute left-1/2 top-[44%] -translate-x-1/2 w-[78%] h-3 bg-[#2a1f33] border-t border-amber/20" />
          {/* 帷幕 */}
          <div className="absolute top-0 left-0 w-[12%] h-[48%] bg-gradient-to-r from-[#3a0a14] to-[#1a0508] opacity-70" />
          <div className="absolute top-0 right-0 w-[12%] h-[48%] bg-gradient-to-l from-[#3a0a14] to-[#1a0508] opacity-70" />
          <div className="absolute top-[2%] left-[10%] right-[10%] h-2 bg-[#5a0a14] opacity-60 rounded-b" />
          <Label text="舞台 STAGE" />
        </>
      );
    case "dining":
      return (
        <>
          {/* 桌子 */}
          {[20, 50, 80].map((l) => (
            <div
              key={l}
              className="absolute"
              style={{
                left: `${l}%`,
                top: "55%",
                width: "16%",
                height: "22%",
                transform: "perspective(200px) rotateX(40deg)",
                background: "linear-gradient(180deg,#2a1f33,#15101c)",
                border: "1px solid rgba(255,182,39,0.12)",
              }}
            />
          ))}
          {/* 桌上小蛋糕剪影 */}
          {[20, 50, 80].map((l) => (
            <div
              key={`c${l}`}
              className="absolute w-3 h-3 bg-[#3a2a1a] rounded-sm"
              style={{ left: `${l + 6}%`, top: "52%" }}
            />
          ))}
          <Label text="就餐区 DINING" />
        </>
      );
    case "backstage":
      return (
        <>
          {/* 备用头颅架 */}
          <div className="absolute top-[20%] left-[15%] w-[30%] h-[28%] border border-amber/15 bg-black/40" />
          <div className="absolute top-[26%] left-[20%] w-10 h-12 rounded-full bg-[#5a3a1a]/40 border border-blood/20" />
          <div className="absolute top-[26%] left-[34%] w-10 h-12 rounded-full bg-[#5a3a1a]/40 border border-blood/20" />
          {/* 散落电线 */}
          <div className="absolute top-[60%] left-[10%] w-[80%] h-1 bg-plum/20 rotate-3" />
          <Label text="后台 BACKSTAGE" />
        </>
      );
    case "westHall":
      return <Corridor label="西厅 W. HALL" />;
    case "eastHall":
      return <Corridor label="东厅 E. HALL" />;
    case "westCorner":
      return <Corner label="西厅角 W. CORNER" />;
    case "eastCorner":
      return <Corner label="东厅角 E. CORNER" />;
    case "pirateCove":
      return (
        <>
          {/* 海盗窟幕布 */}
          <div
            className="absolute left-1/2 top-[30%] -translate-x-1/2 w-[70%] h-[40%] rounded-t-full"
            style={{
              background:
                "repeating-linear-gradient(90deg, #4a0a14 0 18px, #2a0508 18px 36px)",
              borderTop: "3px solid #6a0a14",
              boxShadow: "0 0 40px rgba(196,30,58,0.15)",
            }}
          />
          {/* 星星装饰 */}
          <div className="absolute top-[20%] left-[28%] text-amber/40 text-2xl">★</div>
          <div className="absolute top-[24%] right-[30%] text-amber/30 text-xl">★</div>
          {/* 故障牌 */}
          <div className="absolute top-[44%] left-[8%] px-2 py-1 border border-amber/40 bg-black/60 font-term text-amber text-xs rotate-[-4deg]">
            抱歉！暂停开放
          </div>
          <Label text="海盗窟 PIRATE COVE" />
        </>
      );
    case "kitchen":
      return (
        <>
          {/* 厨房极暗，几乎只有声音 */}
          <div className="absolute inset-0 bg-black/80" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-term text-snow/30 text-center">
            <div className="text-2xl mb-1">— 信号中断 —</div>
            <div className="text-sm">仅音频 AUDIO ONLY</div>
          </div>
        </>
      );
    case "restrooms":
      return (
        <>
          {/* 隔间门 */}
          {[15, 42, 69].map((l) => (
            <div
              key={l}
              className="absolute top-[30%] border border-amber/10 bg-[#15101c]"
              style={{ left: `${l}%`, width: "16%", height: "40%" }}
            />
          ))}
          <Label text="洗手间 RESTROOMS" />
        </>
      );
    default:
      return <Label text="???" />;
  }
}

function Corridor({ label }: { label: string }) {
  return (
    <>
      {/* 走廊尽头的门框 */}
      <div
        className="absolute left-1/2 top-[20%] -translate-x-1/2 w-[34%] h-[40%] border-2 border-amber/15"
        style={{
          background:
            "linear-gradient(180deg, rgba(196,30,58,0.05), transparent)",
        }}
      />
      {/* 走廊墙线 */}
      <div className="absolute top-[44%] left-0 w-[33%] h-px bg-amber/10 rotate-[8deg] origin-left" />
      <div className="absolute top-[44%] right-0 w-[33%] h-px bg-amber/10 -rotate-[8deg] origin-right" />
      <Label text={label} />
    </>
  );
}

function Corner({ label }: { label: string }) {
  return (
    <>
      {/* 角落 + 办公室门 */}
      <div className="absolute left-1/2 top-[15%] -translate-x-1/2 w-[44%] h-[55%] border-2 border-blood/20 bg-black/50" />
      <div className="absolute left-1/2 top-[15%] -translate-x-1/2 w-[20%] h-[55%] border-l border-r border-amber/10 bg-[#0a0810]" />
      <Label text={label} />
    </>
  );
}

function Label({ text }: { text: string }) {
  return (
    <div className="absolute bottom-2 left-2 font-term text-amber/50 text-xs tracking-widest">
      {text}
    </div>
  );
}
