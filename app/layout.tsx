import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const fourcutSans = localFont({
  src: "./fonts/FourcutSans.woff2",
  weight: "400 900",
  variable: "--font-fourcut",
  display: "swap",
});

export const metadata: Metadata = {
  title: "멋사대학 네컷",
  description: "사자와 함께 찍는 네컷사진",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1d1a18",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={fourcutSans.variable}>
      <body>{children}</body>
    </html>
  );
}
