import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Samjho AI — Bills aur forms, asaan zubaan mein",
  description: "Understand Pakistani bills and forms in Urdu, Roman Urdu, or simple English.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
