import type { Metadata } from "next";
import { Library } from "@/components/views/Workspace";

export const metadata: Metadata = { title: "Library" };

export default function Page() {
  return (
    <Library />
  );
}
