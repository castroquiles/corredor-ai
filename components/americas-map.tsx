"use client";
import { useId, useMemo } from "react";
import { geoCircle, geoNaturalEarth1, geoPath } from "d3-geo";
import { MAP, SHAPES } from "@/lib/map-data";
import { COUNTRIES } from "@/lib/countries";
import { useApp, useNow } from "./app";

const projection = geoNaturalEarth1().rotate(MAP.rotate).scale(MAP.scale).translate(MAP.translate);

/** Night hemisphere from the approximate position of the sun. */
function nightPath(now: Date) {
  const day = Math.floor((now.getTime() - Date.UTC(now.getUTCFullYear(), 0, 0)) / 86_400_000);
  const declination = -23.44 * Math.cos((2 * Math.PI * (day + 10)) / 365);
  const sunLon = -15 * (now.getUTCHours() + now.getUTCMinutes() / 60 - 12);
  return geoPath(projection)(geoCircle().center([sunLon + 180, -declination]).radius(90)())!;
}

const CITIES: { name: string; tz: string; at: [number, number] }[] = [
  { name: "Toronto", tz: "America/Toronto", at: [-79.4, 43.7] },
  { name: "Ciudad de México", tz: "America/Mexico_City", at: [-99.1, 19.4] },
  { name: "Bogotá", tz: "America/Bogota", at: [-74.1, 4.7] },
  { name: "São Paulo", tz: "America/Sao_Paulo", at: [-46.6, -23.6] },
  { name: "Buenos Aires", tz: "America/Argentina/Buenos_Aires", at: [-58.4, -34.6] },
];
const ROUTE = geoPath(projection)({ type: "LineString", coordinates: CITIES.map((c) => c.at) })!;

export function AmericasMap({ selected, onSelect, clocks = false }: { selected?: string; onSelect?: (c: string) => void; clocks?: boolean }) {
  const { lang, t } = useApp();
  const now = useNow();
  const fade = useId();
  const night = useMemo(() => (now ? nightPath(now) : ""), [now]);
  return (
    <figure className="map">
      <svg viewBox={`0 0 ${MAP.width} ${MAP.height}`} role={onSelect ? "group" : "img"} aria-label={t("map_now")}>
        <defs>
          <radialGradient id={`${fade}g`}><stop offset=".55" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
          <mask id={`${fade}m`} maskUnits="userSpaceOnUse" x="0" y="0" width={MAP.width} height={MAP.height}>
            <ellipse cx={MAP.width / 2} cy={MAP.height / 2} rx={MAP.width / 2} ry={MAP.height / 2} fill={`url(#${fade}g)`} />
          </mask>
        </defs>
        <g>
          {SHAPES.map((s) => (
            <path key={s.code} d={s.d} className={`land${selected === s.code ? " is-on" : ""}${onSelect ? " can" : ""}`}
              onClick={onSelect ? () => onSelect(s.code) : undefined}>
              <title>{COUNTRIES[s.code][lang]}</title>
            </path>
          ))}
        </g>
        {night && <path d={night} className="night" mask={`url(#${fade}m)`} />}
        {!onSelect && <path d={ROUTE} className="route" pathLength={1} />}
        {!onSelect && CITIES.map((c, i) => {
          const [x, y] = projection(c.at)!;
          const left = i < 2;
          return (
            <g key={c.name} className="city">
              <circle cx={x} cy={y} r="4.5" />
              {clocks && now && (
                <text x={left ? x - 12 : x + 12} y={y - 2} textAnchor={left ? "end" : "start"}>
                  <tspan className="clock">{new Intl.DateTimeFormat(lang, { timeZone: c.tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(now)}</tspan>
                  <tspan x={left ? x - 12 : x + 12} dy="17">{c.name}</tspan>
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption>{t("map_note")}</figcaption>
    </figure>
  );
}
