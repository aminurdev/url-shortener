import { ImageResponse } from "next/og";

export const alt = "Shorten: short links with your own title and icon";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The card chat apps show for the home page itself. */
export default function OpenGraphImage() {
  const line = (width: number) => (
    <div style={{ width, height: 40, borderRadius: 20, background: "#ffffff" }} />
  );
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 90,
          padding: 90,
          background: "#2563eb",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 48 }}>
          {line(300)}
          {line(190)}
          {line(80)}
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 92, letterSpacing: -3 }}>Shorten</div>
          <div style={{ fontSize: 44, lineHeight: 1.3, marginTop: 12 }}>
            Short links with your own title and icon
          </div>
        </div>
      </div>
    ),
    size
  );
}
