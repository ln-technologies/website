import { ImageResponse } from "next/og";

// Next's file convention: this renders the <link rel="apple-touch-icon">.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0a0a0a",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 88,
          fontWeight: 600,
          letterSpacing: "-0.04em",
        }}
      >
        ln<span style={{ color: "#ff6b1a" }}>.</span>
      </div>
    ),
    { ...size },
  );
}
