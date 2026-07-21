import StaticNoise from "./StaticNoise";

// 可复用的 CRT 监控效果层：扫描线 + 暗角 + 噪点 + 移动扫描带
interface Props {
  staticOpacity?: number;
  showScanBand?: boolean;
  children?: React.ReactNode;
}

export default function CRTFilter({
  staticOpacity = 0.14,
  showScanBand = true,
  children,
}: Props) {
  return (
    <>
      <div className="crt-screen absolute inset-0" />
      {/* 扫描线由 crt-screen::before 提供 */}
      <StaticNoise opacity={staticOpacity} />
      {showScanBand && (
        <div className="scanline animate-scan" style={{ top: 0 }} />
      )}
      <div className="vignette" />
      {children}
    </>
  );
}
