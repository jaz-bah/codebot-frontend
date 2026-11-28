import type { Metadata } from "next";

import { BoxShadowTool } from "@/components/dev-tools/box-shadow-tool";

export const metadata: Metadata = {
  title: "Box Shadow Generator",
  description:
    "Build CSS box shadows visually: offsets, blur, spread, colour, opacity and inset layers, with a live preview and copyable CSS.",
};

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false;

export default function BoxShadowPage() {
  return (
    <>
      <h2 className="sr-only">Box Shadow Generator</h2>
      <BoxShadowTool />
    </>
  );
}
