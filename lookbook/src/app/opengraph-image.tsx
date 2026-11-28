import { ImageResponse } from "next/og";
import { getSettings } from "@/lib/content/queries";

export const alt = "Maison — lookbook interactif";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const { brand, hero } = await getSettings();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#efe3d3", color: "#2b2622" }}>
        <div style={{ fontSize: 30, letterSpacing: 10, textTransform: "uppercase" }}>{brand.name}</div>
        <div style={{ fontSize: 88, lineHeight: 1, maxWidth: 900, fontFamily: "serif" }}>{hero.title}</div>
        <div style={{ fontSize: 26, color: "#6b6057" }}>{brand.tagline}</div>
      </div>
    ),
    size,
  );
}
