import { ImageResponse } from "next/og";
import { PaiAgentMark } from "./_components/pai-agent-mark";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background: "#070b14",
          display: "flex",
          height: "100%",
          justifyContent: "center",
          width: "100%",
        }}
      >
        <PaiAgentMark size={136} />
      </div>
    ),
    size,
  );
}
