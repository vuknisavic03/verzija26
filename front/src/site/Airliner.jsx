// Airliner.jsx — detaljan putnički avion odozgo (nos gleda udesno): trup sa senčenjem, strela krila,
// motori, repni stabilizatori, žuti rep i kabina. Crtano za ovaj sajt.
import { useId } from "react";

export default function Airliner({ className = "", style, tone = "light", ...rest }) {
  const id = useId().replace(/:/g, "");
  const dark = tone === "dark";
  const body0 = dark ? "#3a3536" : "#ffffff";
  const body1 = dark ? "#231f20" : "#d9d5cf";
  const wing0 = dark ? "#2e2a2b" : "#f4f2ee";
  const wing1 = dark ? "#1b1819" : "#c9c4bc";
  const edge = dark ? "rgba(255,255,255,.18)" : "rgba(35,31,32,.28)";
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden="true" {...rest}>
      <defs>
        <linearGradient id={`b-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={body0} />
          <stop offset="1" stopColor={body1} />
        </linearGradient>
        <linearGradient id={`w-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={wing1} />
          <stop offset="1" stopColor={wing0} />
        </linearGradient>
      </defs>
      {/* krila (gornje i donje), sa strelom unazad */}
      <g stroke={edge} strokeWidth=".5">
        <path d="M38.5 29.2 26.6 5.2c-.2-.4-.6-.6-1-.6h-3.1c-.6 0-1 .6-.8 1.1l6.4 23.5z" fill={`url(#w-${id})`} />
        <path d="M38.5 34.8 26.6 58.8c-.2.4-.6.6-1 .6h-3.1c-.6 0-1-.6-.8-1.1l6.4-23.5z" fill={`url(#w-${id})`} />
      </g>
      {/* motori ispod krila */}
      <rect x="27.6" y="17.6" width="9.4" height="4" rx="2" fill={dark ? "#fdd503" : "#3b3637"} />
      <rect x="27.6" y="42.4" width="9.4" height="4" rx="2" fill={dark ? "#fdd503" : "#3b3637"} />
      <rect x="35.6" y="18.1" width="1.6" height="3" rx=".8" fill="#fdd503" />
      <rect x="35.6" y="42.9" width="1.6" height="3" rx=".8" fill="#fdd503" />
      {/* repni stabilizatori */}
      <g stroke={edge} strokeWidth=".5">
        <path d="m15.6 29.4-5.2-10c-.2-.3-.5-.5-.9-.5H8.1c-.5 0-.9.5-.7 1l2.4 9.5z" fill={`url(#w-${id})`} />
        <path d="m15.6 34.6-5.2 10c-.2.3-.5.5-.9.5H8.1c-.5 0-.9-.5-.7-1l2.4-9.5z" fill={`url(#w-${id})`} />
      </g>
      {/* trup */}
      <path d="M60.5 32c0 1.7-2 3.1-4.6 3.1H13.2l-5.6 1.5c-.8.2-1.6-.4-1.6-1.2v-6.8c0-.8.8-1.4 1.6-1.2l5.6 1.5h42.7c2.6 0 4.6 1.4 4.6 3.1z" fill={`url(#b-${id})`} stroke={edge} strokeWidth=".5" />
      {/* rep (vertikalni stabilizator, odozgo kao traka) u boji brenda */}
      <path d="M6.6 31.2h9.6c.4 0 .8.4.8.8s-.4.8-.8.8H6.6z" fill="#fdd503" />
      {/* vetrobran kabine */}
      <path d="M56.4 30.3c1.5.3 2.6.9 3 1.7-.4.8-1.5 1.4-3 1.7" fill="none" stroke={dark ? "#fdd503" : "#231f20"} strokeWidth="1" strokeLinecap="round" opacity=".8" />
    </svg>
  );
}
