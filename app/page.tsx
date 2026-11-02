import type { Metadata } from "next";
import { CommandCenter } from "@/components/views/Workspace";

export const metadata: Metadata = { title: { absolute: "Command center · GutenbergAI" } };

export default function Page() {
  return (
    <CommandCenter />
  );
}
