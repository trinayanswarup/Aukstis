import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Marcellus } from "next/font/google";
import "./globals.css";

// "latin-ext" includes Lithuanian letters such as š.
const familjen = Familjen_Grotesk({
  variable: "--font-familjen",
  subsets: ["latin", "latin-ext"],
});

// For titles, floor numbers and prices.
const marcellus = Marcellus({
  variable: "--font-marcellus",
  weight: "400",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: { default: "Aukštis, Vilnius", template: "%s | Aukštis" },
  description:
    "Twelve apartments, one on each floor, in a fictional tower in Vilnius.",
};

export const viewport: Viewport = { themeColor: "#10201f" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${familjen.variable} ${marcellus.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
