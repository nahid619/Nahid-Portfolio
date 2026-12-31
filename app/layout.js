import localFont from "next/font/local";
import { SITE } from "@/lib/site";
import "./globals.css";

const head = localFont({ src: "../assets/fonts/bricolage.woff2", weight: "200 800", variable: "--head", display: "swap" });
const body = localFont({ src: "../assets/fonts/instrument.woff2", weight: "400 700", variable: "--body", display: "swap" });

export const metadata = { metadataBase: new URL(SITE), title: "Nahid Hasan" };

// Runs before the first paint, so a visitor with the light theme never sees a dark flash
const THEME = `try{if(localStorage.getItem("theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" className={`${head.variable} ${body.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME }} /></head>
      <body>{children}</body>
    </html>
  );
}
