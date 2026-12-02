import Script from "next/script";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nội thất Corp",
  description: "Thiết kế và thi công nội thất",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/v5-font-face.min.css" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css" /><link rel="stylesheet" href="/fa-icon-size.css" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Montserrat:400,700%7CDancing+Script:400&display=swap" />
        {/* eslint-disable-next-line @next/next/no-css-tags -- cloned theme CSS served as-is */}
        <link rel="stylesheet" href="/site/site.css" />
      </head>
      <body>
        <script src="/demo-form.js" async />{children}  <Script src="/gsap-fx.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
