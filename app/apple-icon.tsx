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
          background:
            "radial-gradient(circle at 25% 20%, #102a4c 0%, #070b14 68%, #06141e 100%)",
          display: "flex",
          height: "100%",
          justifyContent: "center",
          width: "100%",
        }}
      >
        <PaiAgentMark size={146} />
      </div>
    ),
    size,
  );
}
