import { useId, type CSSProperties, type SVGProps } from "react";

/**
 * Service icons in the same glass style as your IconsRoom icons (calendar-day): radial "glass" gradient from
 * one `hue`, a soft specular highlight, a rim light, a contact shadow, and a little squash-and-bounce that
 * plays on hover. Add the class "ki-on" to play it from code (the active tab / chip does).
 *
 * These four are drawn to match, so the search works today. To use one of YOUR icon files instead, change
 * the matching export to a re-export, for example:
 *
 *    export { ShieldIcon as BouncerIcon } from "./shield-icon";
 *
 * (your icons take the same props: size, hue, className).
 */

type IconProps = SVGProps<SVGSVGElement> & { size?: number; hue?: number };

const css = `.ki-svc{overflow:visible}.ki-svc *{transform-box:fill-box;transform-origin:center}.ki-svc [transform]{transform-box:view-box;transform-origin:0 0}
.ki-svc:hover .a,.ki-svc.ki-on .a{animation:ki-svc-bob 900ms cubic-bezier(.45,0,.25,1) both}
.ki-svc:hover .sh,.ki-svc.ki-on .sh{animation:ki-svc-shd 900ms cubic-bezier(.45,0,.25,1) both}
.ki-svc:hover .w,.ki-svc.ki-on .w{animation:ki-svc-spin 900ms cubic-bezier(.45,0,.25,1) both}
.ki-svc:hover .q,.ki-svc.ki-on .q{animation:ki-svc-pop 700ms cubic-bezier(.34,1.56,.64,1) both}
@keyframes ki-svc-bob{0%,100%{transform:none}18%{transform:scale(1.04,.94)}42%{transform:translateY(-3px) scale(.98,1.03)}64%{transform:scale(1.02,.98)}82%{transform:none}}
@keyframes ki-svc-shd{0%,100%{transform:none}42%{transform:scaleX(.88)}}
@keyframes ki-svc-spin{to{transform:rotate(360deg)}}
@keyframes ki-svc-pop{0%,100%{transform:none}40%{transform:scale(1.14)}70%{transform:scale(.96)}}
@media (prefers-reduced-motion:reduce){.ki-svc *{animation:none!important}}`;

function useUid() {
  return useId().replace(/[^a-zA-Z0-9_-]/g, "");
}

function Svg({
  size = 32,
  hue,
  className = "",
  style,
  children,
  ...props
}: IconProps & { hue: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-svc ${className}`}
      style={{ "--h": hue, ...style } as CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{css}</style>
      {children}
    </svg>
  );
}

function Defs({ uid, lime = false }: { uid: string; lime?: boolean }) {
  return (
    <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
        <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }} />
        <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }} />
        <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }} />
        <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.171 var(--h))" }} />
        <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }} />
      </radialGradient>
      {lime ? (
        <radialGradient id={`l${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
          <stop offset="0" stopColor="#f6ffc9" />
          <stop offset="0.32" stopColor="#d9f96a" />
          <stop offset="0.72" stopColor="#b6e02e" />
          <stop offset="0.9" stopColor="#9cc61f" />
          <stop offset="1" stopColor="#aed42b" />
        </radialGradient>
      ) : null}
      <radialGradient id={`s${uid}`} cx=".3" cy=".17" r=".42">
        <stop offset="0" stopColor="#fff" stopOpacity=".75" />
        <stop offset=".6" stopColor="#fff" stopOpacity=".12" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`r${uid}`} x1=".15" y1="0" x2=".85" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity=".95" />
        <stop offset=".38" stopColor="#fff" stopOpacity="0" />
        <stop offset=".8" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity=".16" />
      </linearGradient>
      <radialGradient id={`sh${uid}`}>
        <stop offset="0" stopColor="#000" stopOpacity=".22" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`sk${uid}`}>
        <stop offset="0" stopColor="#000" stopOpacity=".42" />
        <stop offset=".6" stopColor="#000" stopOpacity=".12" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/** one glass shape: body gradient, specular, rim */
function Glass({ d, uid, g = "b" }: { d: string; uid: string; g?: "b" | "l" }) {
  return (
    <>
      <path d={d} fill={`url(#${g}${uid})`} />
      <path d={d} fill={`url(#s${uid})`} />
      <path d={d} stroke={`url(#r${uid})`} strokeWidth="1" />
    </>
  );
}

function Shadow({ uid }: { uid: string }) {
  return (
    <g className="sh">
      <ellipse cx="32.5" cy="59" rx="21" ry="3.6" fill={`url(#sh${uid})`} />
      <ellipse cx="32" cy="58.4" rx="11" ry="1.8" fill={`url(#sk${uid})`} />
    </g>
  );
}

const ink = { fill: "oklch(.34 .05 var(--h))" } as CSSProperties;
const inkStroke = { stroke: "oklch(.36 .04 var(--h))" } as CSSProperties;

/* ---------- All services: four glass tiles, one of them lime ---------- */
export function AllIcon({ hue = 250, ...props }: IconProps) {
  const uid = useUid();
  const tile = (x: number, y: number) => `M${x + 7} ${y}h7a7 7 0 0 1 7 7v7a7 7 0 0 1-7 7h-7a7 7 0 0 1-7-7v-7a7 7 0 0 1 7-7z`;
  return (
    <Svg hue={hue} {...props}>
      <Defs uid={uid} lime />
      <Shadow uid={uid} />
      <g className="q" style={{ animationDelay: "0ms" }}>
        <Glass d={tile(8, 8)} uid={uid} />
      </g>
      <g className="q" style={{ animationDelay: "70ms" }}>
        <Glass d={tile(35, 8)} uid={uid} />
      </g>
      <g className="q" style={{ animationDelay: "140ms" }}>
        <Glass d={tile(8, 35)} uid={uid} />
      </g>
      <g className="q" style={{ animationDelay: "210ms" }}>
        <Glass d={tile(35, 35)} uid={uid} g="l" />
      </g>
    </Svg>
  );
}

/* ---------- Bouncers & Security: shield with a tick ---------- */
export function BouncerIcon({ hue = 262, ...props }: IconProps) {
  const uid = useUid();
  const shield = "M32 6l20 7.5v16C52 43.5 43.5 52.5 32 57.5C20.5 52.5 12 43.5 12 29.5v-16z";
  return (
    <Svg hue={hue} {...props}>
      <Defs uid={uid} />
      <Shadow uid={uid} />
      <g className="a">
        <Glass d={shield} uid={uid} />
        <path d="M22.5 31.5l7 7 12.5-14" style={inkStroke} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx="21" cy="17.5" rx="3.4" ry="1.15" transform="rotate(-28 21 17.5)" fill="#fff" opacity=".6" />
      </g>
    </Svg>
  );
}

/* ---------- Car Rentals: a little glass car ---------- */
export function CarIcon({ hue = 228, ...props }: IconProps) {
  const uid = useUid();
  return (
    <Svg hue={hue} {...props}>
      <Defs uid={uid} />
      <Shadow uid={uid} />
      <g className="a">
        <Glass d="M17 33l6.2-11.4A4 4 0 0 1 26.7 19.5h11.2a4 4 0 0 1 3.4 1.9L48 33z" uid={uid} />
        <path d="M22 32l4.6-8.4a1.5 1.5 0 0 1 1.3-.8H31.5V32z" style={ink} opacity=".85" />
        <path d="M34 22.8h3.7a1.5 1.5 0 0 1 1.3.7L43.4 32H34z" style={ink} opacity=".85" />
        <Glass d="M6.5 38a5.5 5.5 0 0 1 5.5-5.5h40a5.5 5.5 0 0 1 5.5 5.5v7.5a3 3 0 0 1-3 3H9.5a3 3 0 0 1-3-3z" uid={uid} />
        <circle cx="52.5" cy="38.4" r="2" fill="#fff" opacity=".9" />
        <circle cx="11.5" cy="38.4" r="1.6" fill="#ffd7a1" opacity=".9" />
        <path d="M24 40.5h16" stroke="#fff" strokeOpacity=".45" strokeWidth="1.4" strokeLinecap="round" />
        {[19, 45].map((cx) => (
          <g key={cx} className="w">
            <circle cx={cx} cy="48" r="6.6" fill="#2b2c31" />
            <circle cx={cx} cy="48" r="3.4" fill="#cfd3d9" />
            <path d={`M${cx} 44.6v6.8M${cx - 3.4} 48h6.8`} stroke="#7d838d" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        ))}
      </g>
    </Svg>
  );
}

/* ---------- Apartment Rentals: a glass tower with a side block ---------- */
export function ApartmentIcon({ hue = 130, ...props }: IconProps) {
  const uid = useUid();
  const win = (x: number, y: number, w = 6, h = 5) => (
    <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="1.4" fill="#fff" opacity=".78" />
  );
  return (
    <Svg hue={hue} {...props}>
      <Defs uid={uid} />
      <Shadow uid={uid} />
      <g className="a">
        <Glass d="M41 27h8.5a3 3 0 0 1 3 3v27H41z" uid={uid} />
        {win(44, 33, 5.5, 5)}
        {win(44, 42, 5.5, 5)}
        <Glass d="M17.5 8h21a3 3 0 0 1 3 3v46h-27V11a3 3 0 0 1 3-3z" uid={uid} />
        {[14, 23, 32].map((y) => [21.5, 31].map((x) => win(x, y)))}
        <rect x="26.5" y="46" width="7.5" height="11" rx="1.8" style={ink} opacity=".9" />
        <circle cx="32" cy="52" r=".9" fill="#fff" opacity=".8" />
      </g>
    </Svg>
  );
}
