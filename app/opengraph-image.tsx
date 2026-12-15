import { ImageResponse } from "next/og";
import { PaiAgentMark } from "./_components/pai-agent-mark";

export const alt = "PAI Agent — Sovereign AI for PAI Universe";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background:
            "radial-gradient(circle at top left, #0c2340 0%, #070b14 55%, #091826 100%)",
          color: "#f8fafc",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "center",
          gap: "28px",
          padding: "64px",
          width: "100%",
        }}
      >
        <PaiAgentMark size={132} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "14px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 64, fontWeight: 700, letterSpacing: "-0.03em" }}>
            PAI Agent
          </div>
          <div style={{ fontSize: 28, color: "#94a3b8", maxWidth: 820 }}>
            Sovereign AI for PAI Universe, AxiomID &amp; Pi Network — Arabic &amp; English · Free · No login
          </div>
          <div
            style={{
              marginTop: 8,
              borderRadius: 999,
              border: "1px solid rgba(56,189,248,0.45)",
              background: "rgba(56,189,248,0.14)",
              color: "#7dd3fc",
              fontSize: 22,
              padding: "10px 26px",
            }}
          >
            pai.axiomid.app
          </div>
        </div>
      </div>
    ),
    size,
  );
}
