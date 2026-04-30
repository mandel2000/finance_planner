import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Finance Planner",
  description: "Personal finance tracker",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
