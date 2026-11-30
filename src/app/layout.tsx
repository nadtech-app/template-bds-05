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
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Montserrat:400,700%7CDancing+Script:400&display=swap" />
        {/* eslint-disable-next-line @next/next/no-css-tags -- cloned theme CSS served as-is */}
        <link rel="stylesheet" href="/site/site.css" />
      </head>
      <body>
        <script src="/demo-form.js" async />{children}</body>
    </html>
  );
}
