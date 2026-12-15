import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Prepbase — Your SAT journey, made clear",
  description: "A calmer, smarter space to prepare for the SAT.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
