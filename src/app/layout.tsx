import type { Metadata, Viewport } from "next";
// import { Inter } from "next/font/google"; // Disabled external font fetching
import "./globals.css";

// const inter = Inter({ subsets: ["latin"] }); // Disabled external font fetching

export const metadata: Metadata = {
  title: "CrickPulse | Live Cricket Scoring",
  description: "Real-time cricket live score system",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
