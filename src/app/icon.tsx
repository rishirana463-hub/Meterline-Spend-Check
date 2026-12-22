import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<div style={{ display: "flex", width: "100%", height: "100%", borderRadius: 14, background: "#c6f681", alignItems: "center", justifyContent: "center", gap: 4 }}>
    {[13, 26, 39, 26, 13].map((h, index) => <div key={index} style={{ width: 4, height: h, borderRadius: 3, background: "#102620" }} />)}
  </div>, size);
}
