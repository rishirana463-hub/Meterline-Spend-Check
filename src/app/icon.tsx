import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<div style={{ display: "flex", width: "100%", height: "100%", borderRadius: 12, background: "#2448c5", alignItems: "flex-end", justifyContent: "center", gap: 4, paddingBottom: 17 }}>
    {[12, 20, 30].map((height) => <div key={height} style={{ width: 6, height, background: "#fff" }} />)}
  </div>, size);
}
