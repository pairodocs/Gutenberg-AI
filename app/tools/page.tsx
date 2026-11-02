import type { Metadata } from "next";
import { ToolsHub } from "@/components/views/Workspace";

export const metadata: Metadata = { title: "Tools hub" };

export default function Page() {
  return (
    <ToolsHub />
  );
}
