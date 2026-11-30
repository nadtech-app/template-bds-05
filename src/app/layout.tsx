import type { Metadata } from "next";
import "./globals.css";
import { Footer, Header } from "@/components/sites/bdscorp/SiteChrome";

export const metadata: Metadata = { title: "Nội thất Corp", description: "Thiết kế và thi công nội thất" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi" suppressHydrationWarning><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap"/></head><body suppressHydrationWarning className="min-h-screen bg-white font-sans text-neutral-800"><Header/><main>{children}</main><Footer/></body></html>;
}
