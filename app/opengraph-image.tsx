import { ImageResponse } from "next/og";
import { PaiAgentMark } from "./_components/pai-agent-mark";

export const alt = "PAI Agent — Sovereign AI Workspace | pai.axiomid.app";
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
            "radial-gradient(circle at 18% 18%, #0f2f54 0%, #070b14 54%, #062129 100%)",
          color: "#f8fafc",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "center",
          gap: "24px",
          padding: "56px 64px",
          width: "100%",
        }}
      >
        <PaiAgentMark size={128} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 64, fontWeight: 700, letterSpacing: "-0.03em" }}>
            PAI Agent
          </div>
          <div style={{ fontSize: 28, color: "#cbd5e1", maxWidth: 860 }}>
            Sovereign Multimodal AI Workspace for PAI Universe, AxiomID &amp; Pi Network
          </div>
          <div
            style={{
              display: "flex",
              gap: "12px",
              marginTop: 10,
            }}
          >
            <div
              style={{
                borderRadius: 999,
                border: "1px solid rgba(56,189,248,0.45)",
                background: "rgba(56,189,248,0.14)",
                color: "#7dd3fc",
                fontSize: 20,
                padding: "8px 20px",
              }}
            >
              pai.axiomid.app
            </div>
            <div
              style={{
                borderRadius: 999,
                border: "1px solid rgba(52,211,153,0.45)",
                background: "rgba(16,185,129,0.14)",
                color: "#6ee7b7",
                fontSize: 20,
                padding: "8px 20px",
              }}
            >
              DeepSeek V4.1 Flash · Live
            </div>
            <div
              style={{
                borderRadius: 999,
                border: "1px solid rgba(167,139,250,0.45)",
                background: "rgba(139,92,246,0.14)",
                color: "#ddd6fe",
                fontSize: 20,
                padding: "8px 20px",
              }}
            >
              Arabic &amp; English · Free
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
