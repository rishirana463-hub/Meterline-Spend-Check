import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<div style={{ display: "flex", width: "100%", height: "100%", borderRadius: 12, background: "#202321", alignItems: "flex-end", justifyContent: "center", gap: 4, paddingBottom: 17 }}>
    {[22, 30, 30].map((height, i) => <div key={i} style={{ width: 8, height, background: i === 2 ? "#ff753e" : "#fff", transform: "skewX(-14deg)" }} />)}
  </div>, size);
}
