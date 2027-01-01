import type { ReactNode } from "react";
import RootLayout from "@/app/layout";
import { preset } from "@/presets";
import "./example.css";

export { generateMetadata, generateViewport } from "@/app/layout";
export const dynamic = "force-static";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <RootLayout>
      <div className="example-bar">
        <span><strong>{preset.name}</strong> <span>·</span> read only</span>
        <a href="https://arkivel.com/#examples">all examples <span aria-hidden="true">↗</span></a>
      </div>
      {children}
    </RootLayout>
  );
}
