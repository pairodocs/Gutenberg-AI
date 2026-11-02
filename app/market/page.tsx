import type { Metadata } from "next";
import { MarketIntel } from "@/components/views/Front";

export const metadata: Metadata = { title: "Market Intel" };

export default function Page() {
  return (
    <MarketIntel />
  );
}
