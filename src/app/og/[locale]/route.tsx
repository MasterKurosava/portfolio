import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { routing } from "@/lib/i18n/routing";

const size = { width: 1200, height: 630 };

export const dynamic = "force-static";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** The paint of the first screen in fixed values: satori cannot read the site's CSS variables. */
const TOMATO = "#ff5a36";
const DARK = "#260800";
const CREAM = "#fff1e6";
const YELLOW = "#ffc928";
/** The letters' side, down and to the right, as in the 3D set. */
const SIDE = Array.from({ length: 12 }, (_, i) => `${i + 1}px ${i + 1}px 0 #c93a1a`).join(", ");

const COPY = {
  ru: {
    name: ["МИХАИЛ", "КАЛАЧЁВ"],
    role: "Fullstack-разработчик · Laravel, Vue 3, TypeScript",
    facts: "5 лет · Алматы · офис, гибрид или удалённо",
  },
  en: {
    name: ["MIKHAIL", "KALACHEV"],
    role: "Fullstack developer · Laravel, Vue 3, TypeScript",
    facts: "5 years · Almaty · office, hybrid or remote",
  },
} as const;

/** Static fonts (satori does not read variable ones), Latin and Cyrillic only. */
const font = (name: string) => readFile(join(process.cwd(), `src/assets/fonts/${name}.ttf`));

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = COPY[locale === "en" ? "en" : "ru"];
  const [medium, extraBold, dela, photo] = await Promise.all([
    font("Geologica-500"),
    font("Geologica-800"),
    font("DelaGothicOne"),
    readFile(join(process.cwd(), "src/assets/og-standee.png")),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", backgroundColor: TOMATO, color: DARK, fontFamily: "Geologica" }}>
        <div style={{ position: "absolute", right: 40, bottom: 128, width: 300, height: 300, borderRadius: 300, backgroundColor: YELLOW, display: "flex" }} />
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <img src={`data:image/png;base64,${photo.toString("base64")}`} width={580} height={490} style={{ position: "absolute", right: -10, bottom: 128 }} />
        <div style={{ position: "absolute", left: 56, top: 150, display: "flex", flexDirection: "column", fontFamily: "Dela", color: CREAM }}>
          {t.name.map((line) => (
            <div key={line} style={{ display: "flex", fontSize: 118, lineHeight: 1.12, letterSpacing: -4, textShadow: SIDE }}>
              {line}
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 128, padding: "0 60px", display: "flex", alignItems: "center", justifyContent: "space-between", backgroundColor: DARK, color: CREAM }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ display: "flex", fontSize: 32, fontWeight: 800 }}>{t.role}</div>
            <div style={{ display: "flex", fontSize: 25, fontWeight: 500, color: "#ffc9b5" }}>{t.facts}</div>
          </div>
          <div style={{ display: "flex", fontSize: 32, fontWeight: 800, color: YELLOW }}>kalachev.dev</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geologica", data: medium, weight: 500, style: "normal" },
        { name: "Geologica", data: extraBold, weight: 800, style: "normal" },
        { name: "Dela", data: dela, weight: 400, style: "normal" },
      ],
    },
  );
}
