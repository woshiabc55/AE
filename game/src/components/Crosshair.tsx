interface Props {
  reloading: boolean;
}

/** 动态十字准星 —— 换弹时隐藏并显示提示 */
export function Crosshair({ reloading }: Props) {
  if (reloading) {
    return (
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="font-pixel text-[10px] text-hud-amber animate-flicker">
          RELOADING
        </span>
      </div>
    );
  }
  const arm = "absolute bg-hud-amber/90";
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div className="relative h-6 w-6">
        <span className={`${arm} left-1/2 top-0 h-2 w-[2px] -translate-x-1/2`} />
        <span className={`${arm} left-1/2 bottom-0 h-2 w-[2px] -translate-x-1/2`} />
        <span className={`${arm} top-1/2 left-0 w-2 h-[2px] -translate-y-1/2`} />
        <span className={`${arm} top-1/2 right-0 w-2 h-[2px] -translate-y-1/2`} />
        <span className="absolute left-1/2 top-1/2 h-[2px] w-[2px] -translate-x-1/2 -translate-y-1/2 bg-hud-amber" />
      </div>
    </div>
  );
}
