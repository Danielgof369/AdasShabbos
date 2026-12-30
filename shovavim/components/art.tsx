import { useId, type ReactNode } from "react";

/** Illustrations. Flat shapes, except the glow around the bush. */

/** Sky behind each week, top and horizon: it gets lighter from Shemos to Tetzaveh. */
export const SKY = [
  ["#10153a", "#35307a"],
  ["#141a45", "#50367f"],
  ["#1a2052", "#6c3f86"],
  ["#222869", "#93488a"],
  ["#2d3378", "#bd5a80"],
  ["#3b4188", "#dc7470"],
  ["#51579c", "#f0976a"],
  ["#6670b4", "#fbc277"],
];

const FLAME =
  "M0 0C-34 0-42-30-26-52C-20-42-14-40-12-44C-18-66-4-84 6-100C6-80 34-62 32-32C31-12 18 0 0 0Z";

export function Flame({ x = 0, y = 0, s = 1, className }: { x?: number; y?: number; s?: number; className?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className={className}>
        <path d={FLAME} fill="#f0703c" />
        <path d={FLAME} fill="#ffb03b" transform="translate(1 0) scale(.72)" />
        <path d={FLAME} fill="#fff0b8" transform="translate(2 0) scale(.4)" />
      </g>
    </g>
  );
}

const BRANCHES = [-78, -56, -36, -16, 6, 26, 46, 68, 82];

/** The burning bush, standing on (x, y), about 200 units tall at s = 1. Its leaves stay green. */
function Bush({ x, y, s }: { x: number; y: number; s: number }) {
  const glow = useId();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <radialGradient id={glow}>
        {[[0, 0.46], [0.3, 0.42], [0.5, 0.26], [0.7, 0.12], [0.85, 0.04], [1, 0]].map(([at, o]) => (
          <stop key={at} offset={at} stopColor="#ff9a5a" stopOpacity={o} />
        ))}
      </radialGradient>
      <circle cy={-85} r={270} fill={`url(#${glow})`} />
      <ellipse rx={120} ry={13} cy={4} fill="#ffb35c" opacity={0.55} />
      <Flame x={-52} y={-26} s={1.15} className="flicker" />
      <Flame x={54} y={-24} s={1.2} className="flicker flicker-b" />
      <Flame x={0} y={-14} s={1.95} className="flicker flicker-c" />
      <g stroke="#3a1d35" strokeLinecap="round" fill="none">
        {BRANCHES.map((a, i) => {
          const r = (a * Math.PI) / 180;
          const len = 112 + (i % 3) * 16;
          const [ex, ey] = [Math.sin(r) * len, -Math.cos(r) * len * 0.95 - 12].map(Math.round);
          return <path key={a} strokeWidth={i % 2 ? 4 : 6} d={`M0 0Q${Math.round(ex * 0.2)} ${Math.round(ey * 0.7)} ${ex} ${ey}`} />;
        })}
      </g>
      {BRANCHES.flatMap((a, i) => {
        const r = (a * Math.PI) / 180;
        const len = 112 + (i % 3) * 16;
        return [0.62, 0.82, 1].map((t, j) => {
          const cx = Math.round(Math.sin(r) * len * t * (0.75 + 0.25 * t));
          const cy = Math.round((-Math.cos(r) * len * 0.95 - 12) * (t + (1 - t) * 0.25));
          return (
            <g key={`${a}-${t}`} transform={`translate(${cx} ${cy}) rotate(${a + (j % 2 ? 40 : -35)})`}>
              <ellipse rx={6} ry={13} fill={(i + j) % 2 ? "#2f7a5b" : "#1f5a4b"} />
              <path d="M0 13A6 13 0 0 0 0-13Z" fill="#8fc48a" opacity={0.75} />
            </g>
          );
        });
      })}
    </g>
  );
}

/** Repeatable scatter, the same on server and client. */
const spot = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return Math.round((v - Math.floor(v)) * 1000) / 10;
};

export function Stars({ count, gold = 0, low = 62 }: { count: number; gold?: number; low?: number }) {
  return (
    <svg aria-hidden className="absolute inset-0 size-full">
      <g className="opacity-50 sm:opacity-100">
      {Array.from({ length: count }, (_, i) => (
        <circle key={i} cx={`${spot(i, 1)}%`} cy={`${(spot(i, 2) * low) / 100}%`} r={0.6 + (i % 4) * 0.3} fill="#dfe0ff" opacity={0.35 + (i % 3) * 0.2} />
      ))}
      </g>
      {Array.from({ length: gold }, (_, i) => (
        <circle key={`g${i}`} cx={`${spot(i, 3)}%`} cy={`${spot(i, 4) * 0.38}%`} r={2.1} fill="#ffd27a" />
      ))}
    </svg>
  );
}

export function HeroScene() {
  return (
    <svg aria-hidden viewBox="0 0 1440 700" preserveAspectRatio="xMaxYMax slice" className="absolute inset-x-0 bottom-0 h-[25rem] w-full lg:h-full">
      <path fill="#7a4a92" opacity=".55" d="M0 470C120 430 190 440 290 400C360 372 430 420 520 398C600 380 640 330 700 300C740 268 770 236 806 226C838 232 850 268 892 286C960 326 1010 372 1090 366C1180 356 1240 300 1310 312C1370 322 1400 350 1440 346V700H0Z" />
      <path fill="#54397f" d="M0 530C150 486 260 520 380 478C480 446 560 486 660 440C720 410 760 350 812 338C856 350 880 404 950 432C1050 470 1130 452 1220 420C1310 392 1380 430 1440 420V700H0Z" />
      <path fill="#3d2d6b" d="M0 590C180 540 340 570 520 540C700 510 820 560 980 548C1140 536 1290 490 1440 520V700H0Z" />
      <path fill="#a9597a" d="M760 552C880 562 940 553 1010 545C1140 532 1290 490 1440 520V548C1330 540 1220 560 1130 580C1000 606 860 590 760 552Z" />
      <path fill="#e5936a" opacity=".55" d="M905 556C985 552 1100 536 1235 516C1265 540 1180 566 1080 578C1000 586 930 574 905 556Z" />
      <path fill="#2b2257" d="M0 640C200 590 420 630 640 604C760 590 860 598 980 612C1160 632 1300 580 1440 588V700H0Z" />
      <path fill="#7b4a86" d="M1064 566C1010 588 1120 606 1080 626C1040 646 900 650 840 700H1010C1040 664 1160 650 1170 622C1176 602 1080 590 1096 566Z" />
      <Bush x={1080} y={556} s={1.18} />
      <path fill="#1f1a48" d="M0 672C240 640 420 684 700 664C860 652 1000 690 1180 674C1290 664 1380 640 1440 646V701H0Z" />
    </svg>
  );
}

const dune = (c: string, d: string) => <path fill={c} d={d} />;

const SCENES: ReactNode[] = [
  // Shemos: the bush
  <>
    {dune("#4a3a82", "M0 205C50 180 90 200 140 170C180 150 210 172 240 160V300H0Z")}
    {dune("#2f265f", "M0 248C70 222 160 252 240 226V300H0Z")}
    <Bush x={120} y={244} s={0.62} />
    {dune("#1b1742", "M0 280C80 262 150 286 240 268V300H0Z")}
  </>,
  // Va'era: the Nile
  <>
    <circle cx={182} cy={64} r={20} fill="#ffd9a0" />
    <path fill="#a3627f" d="M92 88L176 206H8Z" /><path fill="#603b78" d="M92 88L176 206H108Z" />
    <path fill="#8a5280" d="M186 136L236 206H136Z" /><path fill="#4d3270" d="M186 136L236 206H194Z" />
    <path fill="#2a2a6b" d="M0 204H240V300H0Z" />
    <path stroke="#ffd9a0" strokeWidth="4" strokeLinecap="round" opacity=".8" d="M164 220H200M150 234H214M170 248H194M158 264H206" />
    <g stroke="#1b1742" strokeWidth="5" strokeLinecap="round" fill="none">
      <path d="M22 300C24 250 18 214 12 188M42 300C42 258 46 226 54 200M64 300C62 270 68 246 78 226" />
    </g>
    <g fill="#c98a5a"><ellipse cx="11" cy="180" rx="6" ry="17" /><ellipse cx="56" cy="190" rx="6" ry="17" transform="rotate(12 56 190)" /><ellipse cx="81" cy="218" rx="5" ry="14" transform="rotate(24 81 218)" /></g>
  </>,
  // Bo: the new moon over the marked doors
  <>
    <path fill="#fff0c4" transform="translate(270 0) scale(-1 1)" d="M142 36A46 46 0 1 0 172 112A54 54 0 0 1 142 36Z" />
    <path fill="#4a3178" d="M0 190H54V168H112V196H168V160H240V300H0Z" />
    <path fill="#35265f" d="M0 226H78V206H176V300H0Z" /><path fill="#6b4080" d="M78 206H176V300H78Z" />
    <path fill="#2a1d4c" d="M176 230H240V300H176Z" />
    <path fill="#ffc063" d="M106 236H148V300H106Z" />
    <path fill="#c43f4a" d="M96 226H158V236H96ZM96 236H106V276H96ZM148 236H158V276H148Z" />
    <path fill="#ffc063" d="M18 246H36V264H18ZM198 250H214V266H198ZM22 200H34V212H22ZM194 180H206V194H194Z" />
  </>,
  // Beshalach: the sea
  <>
    <circle cx={120} cy={150} r={62} fill="#ffcf8a" opacity=".3" /><circle cx={120} cy={150} r={36} fill="#ffe7b0" />
    <path fill="#e3b083" d="M104 172H136L196 300H44Z" /><path fill="#f7d3a0" d="M112 172H126L142 300H92Z" />
    <path fill="#1f6f9c" d="M0 70C34 60 48 92 72 88C92 86 88 116 104 128V178L44 300H0Z" />
    <path fill="#2f96b8" d="M0 70C34 60 48 92 72 88C92 86 88 116 104 128C80 122 78 108 58 110C34 112 26 92 0 98Z" />
    <path fill="#175381" d="M240 56C206 50 194 84 170 82C150 82 152 114 136 128V178L196 300H240Z" />
    <path fill="#2683ac" d="M240 56C206 50 194 84 170 82C150 82 152 114 136 128C160 122 164 104 182 106C206 108 214 84 240 86Z" />
    <g stroke="#bfe9ee" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".8">
      <path d="M6 70C34 62 48 92 72 88C90 87 88 114 102 126M234 57C206 52 194 84 170 82C152 83 152 112 138 126" />
      <path opacity=".5" d="M10 140C30 134 44 152 66 146M6 190C26 184 40 200 58 194M232 134C210 130 198 148 178 142M236 188C216 182 204 198 186 192" />
    </g>
  </>,
  // Yisro: Har Sinai
  <>
    {[104, 74, 46].map((r, i) => <circle key={r} cx={120} cy={92} r={r} fill="#ffe2a0" opacity={0.18 + i * 0.12} />)}
    <path fill="#7d4683" d="M0 236C30 214 52 214 74 172C92 138 100 98 120 90C142 96 150 140 170 176C188 208 214 214 240 230V300H0Z" />
    <path fill="#4a2f6c" d="M120 90C142 96 150 140 170 176C188 208 214 214 240 230V300H132C150 240 112 200 126 160C132 136 122 112 120 90Z" />
    <g fill="#f8d9d2"><path d="M52 118C52 104 72 100 80 110C88 98 110 102 110 116C120 116 122 128 112 130H54C42 130 42 118 52 118Z" /><path opacity=".85" d="M132 140C132 128 150 124 158 134C166 124 186 128 186 140C196 141 196 152 186 153H134C122 153 122 141 132 140Z" /></g>
    <path fill="#ffe08a" d="M178 30L156 72H172L160 108L196 60H178L192 30ZM62 44L46 76H58L50 102L76 66H63L73 44Z" />
    <g fill="#3f8a5f"><circle cx="36" cy="262" r="16" /><circle cx="60" cy="272" r="13" /><circle cx="204" cy="262" r="17" /><circle cx="178" cy="274" r="12" /></g>
    {dune("#2f2352", "M0 276C70 264 160 286 240 270V300H0Z")}
  </>,
  // Mishpatim: the luchos, square as Chazal describe them
  <>
    {dune("#8c4c80", "M0 210C60 180 100 214 150 186C190 166 214 186 240 178V300H0Z")}
    {[120, 86].map((r) => <circle key={r} cx={120} cy={158} r={r} fill="#ffe2a0" opacity=".2" />)}
    <path fill="#6f5d8c" d="M26 134L36 124H116V206L106 216ZM126 134L136 124H216V206L206 216Z" />
    <path fill="#d8cde4" d="M26 134H106V216H26ZM126 134H206V216H126Z" /><path fill="#efe7f3" d="M26 134H106L26 196ZM126 134H206L126 196Z" />
    <g stroke="#8a6aa0" strokeWidth="4" strokeLinecap="round">
      {[147, 161, 175, 189, 203].map((y, i) => <path key={y} d={`M${44 + (i % 2) * 10} ${y}H92M${148 - (i % 3) * 5} ${y}H192`} />)}
    </g>
    {dune("#4a2f6c", "M0 222C80 204 160 224 240 208V300H0Z")}
  </>,
  // Terumah: the Mishkan
  <>
    {dune("#a65a86", "M0 180C60 146 110 176 160 148C200 132 220 150 240 144V300H0Z")}
    <path fill="#b0383f" d="M52 128L74 108H206L188 128Z" />
    <path fill="#7d2438" d="M188 128L206 108V214L188 236Z" />
    <path fill="#f4c56a" d="M52 128H188V236H52Z" />
    <path fill="#3a4fa3" d="M64 138H98V236H64ZM142 138H176V236H142Z" /><path fill="#7b3f94" d="M98 138H120V236H98Z" /><path fill="#c43f4a" d="M120 138H142V236H120Z" />
    <path stroke="#fff3e2" strokeWidth="2" opacity=".55" d="M75 138V236M87 138V236M109 138V236M131 138V236M153 138V236M165 138V236" />
    {dune("#6b3a6e", "M0 238C80 226 160 244 240 230V300H0Z")}
    <path fill="#fff3e2" d="M0 226C20 236 34 226 48 230V276C34 272 20 282 0 272ZM192 230C206 226 222 236 240 226V272C222 282 206 272 192 276Z" />
    <path stroke="#c98a3a" strokeWidth="5" strokeLinecap="round" d="M4 216V284M48 216V284M192 216V284M236 216V284" />
  </>,
  // Tetzaveh: pure olive oil for the light
  <>
    <circle cx={120} cy={300} r={170} fill="#ffe7a8" opacity=".45" /><circle cx={120} cy={300} r={120} fill="#fff3cf" opacity=".6" />
    {[64, 40].map((r) => <circle key={r} cx={166} cy={148} r={r} fill="#fff3c4" opacity=".4" />)}
    <path stroke="#5a6b34" strokeWidth="5" strokeLinecap="round" fill="none" d="M14 92C50 96 86 84 112 54" />
    {[[30, 82, -30], [44, 104, 40], [62, 74, -40], [76, 98, 30], [92, 56, -55], [104, 80, 10]].map(([x, y, a]) => (
      <ellipse key={x} cx={x} cy={y} rx={17} ry={6.5} fill={a > 0 ? "#6f8f46" : "#4d7040"} transform={`rotate(${a} ${x} ${y})`} />
    ))}
    <g fill="#3c3f63"><circle cx="54" cy="96" r="7" /><circle cx="86" cy="86" r="7" /></g>
    <path fill="#b5583f" d="M52 150H92V166C116 180 120 206 112 232C108 246 98 254 90 256H54C46 254 36 246 32 232C24 206 28 180 52 166Z" />
    <path fill="#84374a" d="M80 150H92V166C116 180 120 206 112 232C108 246 98 254 90 256H72C98 232 100 190 80 166Z" />
    <path fill="#d97f55" d="M46 142H98V154H46Z" /><path stroke="#84374a" strokeWidth="7" fill="none" d="M94 158C122 152 130 176 114 190" />
    <Flame x={166} y={204} s={0.82} className="flicker" />
    <path fill="#d9953a" d="M126 204H206C206 226 190 236 176 238V250H194V258H138V250H156V238C142 236 126 226 126 204Z" />
    <path fill="#9c5c34" d="M168 204H206C206 226 190 236 176 238V250H194V258H168Z" />
    {dune("#8a4a5e", "M0 264C80 248 160 268 240 256V300H0Z")}
  </>,
];

export function WeekScene({ n }: { n: number }) {
  const [top, low] = SKY[n - 1];
  return (
    <span aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(${top}, ${low} 80%)` }}>
      {n < 6 && <Stars count={26} low={55} />}
      <svg viewBox="0 0 240 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">{SCENES[n - 1]}</svg>
    </span>
  );
}

const PILLAR_ART: Record<string, ReactNode> = {
  yisrael: (
    <>
      {[92, 62].map((r) => <circle key={r} cx={160} cy={84} r={r} fill="#fff3cf" opacity=".45" />)}
      <Flame x={160} y={104} s={0.72} />
      <path fill="#5b2f63" d="M34 122C80 108 130 112 160 130C190 112 240 108 286 122V188C240 176 190 178 160 194C130 178 80 176 34 188Z" />
      <path fill="#fffaf0" d="M44 112C86 100 132 104 160 122V182C132 166 86 164 44 176Z" /><path fill="#f3dfc8" d="M276 112C234 100 188 104 160 122V182C188 166 234 164 276 176Z" />
      <path stroke="#b98aa0" strokeWidth="4" strokeLinecap="round" fill="none" d="M62 126C92 119 122 122 144 131M62 142C92 135 122 138 144 147M176 131C198 122 228 119 258 126M176 147C198 138 228 135 258 142" />
    </>
  ),
  bayis: (
    <>
      <circle cx={246} cy={46} r={22} fill="#fff0c4" />
      <path fill="#7a2f52" d="M70 92L160 28L250 92V200H70Z" /><path fill="#5b2148" d="M160 28L250 92V200H190Z" />
      <path fill="#ffe0a0" d="M108 104H212V170H108Z" />
      <path fill="#fffaf0" d="M132 142H142V166H132ZM178 142H188V166H178Z" /><path fill="#d9953a" d="M126 164H148V170H126ZM172 164H194V170H172Z" />
      <Flame x={137} y={142} s={0.24} /><Flame x={183} y={142} s={0.24} />
      <path stroke="#7a2f52" strokeWidth="6" d="M160 104V170" /><path fill="#5b2148" d="M98 168H222V178H98Z" />
    </>
  ),
  machshava: (
    <>
      {[104, 76, 50].map((r, i) => <circle key={r} cx={160} cy={132} r={r} fill="#ffd27a" opacity={0.2 + i * 0.2} />)}
      <circle cx={160} cy={132} r={32} fill="#fff3cf" />
      <path fill="#3d2d6b" d="M0 140C60 112 110 142 160 134C210 124 260 108 320 134V200H0Z" />
      <path fill="#f3a66d" d="M118 158H202L190 164H130ZM104 172H216L200 179H120Z" />
      <path fill="#1f1a48" d="M0 176C40 164 74 172 100 200H0ZM320 170C280 160 246 172 220 200H320Z" />
    </>
  ),
};

export function PillarArt({ id }: { id: string }) {
  return <svg aria-hidden viewBox="0 -24 320 224" className="block w-full">{PILLAR_ART[id]}</svg>;
}

/** The night sky at the top of every page but the homepage. */
export function PageTop({ title, back, children }: { title: string; back?: ReactNode; children?: ReactNode }) {
  return (
    <div className="relative overflow-hidden text-cream" style={{ background: "linear-gradient(#10153a, #35307a 60%, #b8567c)" }}>
      <Stars count={60} low={70} />
      <svg aria-hidden viewBox="0 0 1440 160" preserveAspectRatio="xMaxYMax slice" className="absolute inset-x-0 bottom-0 h-28 w-full overflow-visible sm:h-36">
        <path fill="#54397f" d="M0 90C220 40 420 110 640 70C800 40 900 16 1000 24C1120 36 1240 100 1440 60V160H0Z" />
        <path fill="#2b2257" d="M0 124C260 84 520 134 800 104C1040 80 1240 124 1440 96V160H0Z" />
        <Bush x={1330} y={116} s={0.36} />
        <path fill="#fff8ee" d="M0 150C300 128 620 158 900 142C1140 130 1300 152 1440 138V161H0Z" />
      </svg>
      <div className="relative mx-auto max-w-2xl px-4 pb-32 pt-8 sm:pb-36 sm:pt-12">
        {back}
        <h1 className="font-display text-4xl leading-tight text-balance sm:text-5xl">{title}</h1>
        {children && <div className="mt-3 max-w-md text-lg text-cream/90">{children}</div>}
      </div>
    </div>
  );
}

/** One lamp per week. The flame grows with the days kept. */
export function Lamp({ days }: { days?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 40 52" className="mx-auto block h-12 w-full max-w-10">
      {!!days && <><circle cx={20} cy={24} r={8 + days * 1.6} fill="#ffd27a" opacity=".45" /><Flame x={20} y={36} s={0.14 + days * 0.028} /></>}
      <path fill={days === undefined ? "#d9cbbb" : "#b8742f"} d="M5 36H35C35 44 28 47 25 47V50H15V47C12 47 5 44 5 36Z" />
    </svg>
  );
}
