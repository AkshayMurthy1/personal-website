import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Akshay",
  description: "A minimalist physics-inspired personal website hero.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
