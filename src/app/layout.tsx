import type { Metadata } from "next";
import "./globals.css";
import "./original-flight.css";

export const metadata: Metadata = {
  title: "Pack Pal — India to Seattle",
  description: "A joyful, animated packing companion for your big move from India to Seattle."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
