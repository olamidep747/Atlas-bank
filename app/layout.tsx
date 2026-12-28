import type { Metadata } from "next";
import "./globals.css";
import PwaInstall from "@/app/components/PwaInstall";

export const metadata: Metadata = {
  title: "ATLAS Bank — Your Future. Our Priority.",
  description: "A clearer, more confident way to manage your money. Discover ATLAS digital banking.",
  applicationName: "ATLAS Bank",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "ATLAS" },
  formatDetection: { telephone: false },
  icons: { icon: "/atlas-icon.svg", shortcut: "/atlas-icon.svg", apple: "/atlas-icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<PwaInstall /></body></html>;
}