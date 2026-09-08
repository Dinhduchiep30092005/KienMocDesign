/**
 * Hình minh hoạ bố cục cho từng loại khối, dùng ở bảng "Thêm khối".
 *
 * Vẽ bằng SVG chứ không chụp màn hình thật: ảnh chụp sẽ phải chụp lại mỗi lần nội dung đổi, nặng
 * thêm vài trăm KB cho `public/`, và ở cỡ 120px thì một khối "ảnh cạnh nội dung" chụp thật cũng chỉ
 * còn là hai mảng màu. Sơ đồ khối nói đúng thứ người ta cần biết khi chọn: **bố cục** trông ra sao.
 */

const W = 120;
const H = 72;

/** Mảng đặc — ảnh. */
function Box(props: { x: number; y: number; w: number; h: number; tone?: "img" | "soft" }) {
  return (
    <rect
      x={props.x}
      y={props.y}
      width={props.w}
      height={props.h}
      rx={2}
      fill={props.tone === "soft" ? "#e6e7e8" : "#c3c4c7"}
    />
  );
}

/** Vạch ngang — một dòng chữ. */
function Line(props: { x: number; y: number; w: number; strong?: boolean }) {
  return (
    <rect
      x={props.x}
      y={props.y}
      width={props.w}
      height={props.strong ? 4 : 2.5}
      rx={1.2}
      fill={props.strong ? "#8c8f94" : "#c3c4c7"}
    />
  );
}

function Play(props: { cx: number; cy: number }) {
  return (
    <>
      <circle cx={props.cx} cy={props.cy} r={7} fill="#fff" opacity={0.85} />
      <path
        d={`M${props.cx - 2.5} ${props.cy - 4} L${props.cx + 4} ${props.cy} L${props.cx - 2.5} ${props.cy + 4} Z`}
        fill="#8c8f94"
      />
    </>
  );
}

/** Lưới n cột × m hàng, dùng lại cho các khối danh sách. */
function Grid({ cols, rows, y = 8, gap = 4, height = H - 16 }: { cols: number; rows: number; y?: number; gap?: number; height?: number }) {
  const cellW = (W - 16 - gap * (cols - 1)) / cols;
  const cellH = (height - gap * (rows - 1)) / rows;
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push(
        <Box
          key={`${r}-${c}`}
          x={8 + c * (cellW + gap)}
          y={y + r * (cellH + gap)}
          w={cellW}
          h={cellH}
        />,
      );
    }
  }
  return <>{cells}</>;
}

const DRAWINGS: Record<string, React.ReactNode> = {
  BannerImageBase: (
    <>
      <Line x={34} y={8} w={52} strong />
      <Box x={8} y={18} w={104} h={36} />
      <Line x={20} y={60} w={80} />
    </>
  ),

  BannerOverlay: (
    <>
      <Box x={0} y={0} w={W} h={H} />
      <Line x={34} y={30} w={52} strong />
      <Line x={28} y={40} w={64} />
    </>
  ),

  BaseCoverflowShowcase: (
    <>
      <Box x={4} y={20} w={26} h={32} tone="soft" />
      <Box x={34} y={12} w={52} h={48} />
      <Box x={90} y={20} w={26} h={32} tone="soft" />
    </>
  ),

  BaseImageSwiper: (
    <>
      <Box x={-6} y={18} w={30} h={36} tone="soft" />
      <Box x={28} y={18} w={30} h={36} />
      <Box x={62} y={18} w={30} h={36} />
      <Box x={96} y={18} w={30} h={36} tone="soft" />
    </>
  ),

  ContactMapSection: (
    <>
      <Line x={8} y={12} w={40} strong />
      <Box x={8} y={22} w={44} h={8} tone="soft" />
      <Box x={8} y={34} w={44} h={8} tone="soft" />
      <Box x={8} y={48} w={24} h={9} />
      <Box x={60} y={12} w={52} h={48} />
    </>
  ),

  ContactSection: (
    <>
      <Line x={22} y={16} w={76} strong />
      <Box x={16} y={30} w={88} h={9} tone="soft" />
      <Box x={16} y={44} w={88} h={9} tone="soft" />
      <Box x={44} y={58} w={32} h={8} />
    </>
  ),

  ImageContentSection: (
    <>
      <Box x={8} y={12} w={62} h={48} />
      <Line x={76} y={20} w={36} strong />
      <Line x={76} y={30} w={36} />
      <Line x={76} y={38} w={30} />
      <Line x={76} y={46} w={34} />
    </>
  ),

  IntroSection: (
    <>
      <Line x={30} y={16} w={60} strong />
      <Line x={20} y={28} w={80} />
      <Line x={20} y={36} w={80} />
      <Line x={30} y={44} w={60} />
      <Box x={46} y={54} w={28} h={9} />
    </>
  ),

  ListProject: <Grid cols={3} rows={2} />,

  MapSection: (
    <>
      <Box x={8} y={14} w={104} h={44} tone="soft" />
      <circle cx={60} cy={32} r={5} fill="#8c8f94" />
      <path d="M60 38 L56 32 L64 32 Z" fill="#8c8f94" />
    </>
  ),

  NewsList: (
    <>
      <Box x={8} y={10} w={30} h={22} />
      <Line x={44} y={14} w={64} strong />
      <Line x={44} y={24} w={48} />
      <Box x={8} y={40} w={30} h={22} />
      <Line x={44} y={44} w={64} strong />
      <Line x={44} y={54} w={48} />
    </>
  ),

  ProjectFilter: (
    <>
      <Line x={8} y={34} w={40} />
      <rect x={76} y={26} width={36} height={16} rx={8} fill="#c3c4c7" />
    </>
  ),

  ProjectSearch: (
    <>
      <Box x={0} y={0} w={W} h={26} />
      <rect x={30} y={8} width={60} height={10} rx={5} fill="#fff" opacity={0.9} />
      <Grid cols={3} rows={1} y={32} height={32} />
    </>
  ),

  SpaceSection: (
    <>
      <rect
        x={8}
        y={22}
        width={104}
        height={28}
        rx={2}
        fill="none"
        stroke="#c3c4c7"
        strokeWidth={1.5}
        strokeDasharray="4 4"
      />
    </>
  ),

  StrengthsSection: (
    <>
      <Box x={0} y={0} w={W} h={H} tone="soft" />
      {[16, 52, 88].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={26} r={7} fill="#c3c4c7" />
          <rect x={cx - 14} y={40} width={28} height={3.5} rx={1.5} fill="#8c8f94" />
          <rect x={cx - 12} y={48} width={24} height={2.5} rx={1.2} fill="#c3c4c7" />
        </g>
      ))}
    </>
  ),

  TeamArchitect: (
    <>
      <Line x={8} y={18} w={40} strong />
      <Line x={8} y={28} w={44} />
      <Line x={8} y={36} w={36} />
      <Box x={62} y={10} w={24} h={26} />
      <Box x={90} y={10} w={24} h={26} />
      <Box x={62} y={40} w={24} h={26} />
      <Box x={90} y={40} w={24} h={26} />
    </>
  ),

  VideoFeatureSlider: (
    <>
      <Box x={4} y={20} w={34} h={32} />
      <Box x={43} y={14} w={34} h={44} />
      <Box x={82} y={20} w={34} h={32} />
      <Play cx={60} cy={36} />
    </>
  ),

  VideoList: (
    <>
      <Box x={8} y={10} w={50} h={24} />
      <Box x={62} y={10} w={50} h={24} />
      <Box x={8} y={40} w={50} h={24} />
      <Box x={62} y={40} w={50} h={24} />
      <Play cx={33} cy={22} />
      <Play cx={87} cy={22} />
    </>
  ),
};

export default function BlockThumb({ name }: { name: string }) {
  return (
    <svg className="adm-thumbsvg" viewBox={`0 0 ${W} ${H}`} role="img" aria-hidden="true">
      <rect x={0} y={0} width={W} height={H} fill="#f6f7f7" />
      {DRAWINGS[name] ?? <Line x={30} y={34} w={60} />}
    </svg>
  );
}
