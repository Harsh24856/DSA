import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "DSA Daily: know what to solve today, and see why it works";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  const logo = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/logo/icon-512.png"))).toString("base64")}`;
  // the background matches the icon tile, so only the metal mark shows
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 48px 0 80px", background: "#0B0E14", color: "#EEF1F7" }}>
      <div style={{ display: "flex", flexDirection: "column", width: 620 }}>
        <div style={{ fontSize: 32, fontWeight: 600, color: "#8EACFF" }}>DSA Daily</div>
        <div style={{ marginTop: 24, fontSize: 68, fontWeight: 600, lineHeight: 1.1, letterSpacing: -2 }}>Know what to solve today, and see why it works</div>
      </div>
      <img src={logo} width={440} height={440} alt="" />
    </div>,
    size,
  );
}
