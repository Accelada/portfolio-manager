import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Cartera | Tu patrimonio, en perspectiva", description: "Panel de demostraci?n de carteras de inversi?n" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="es" suppressHydrationWarning><body>{children}</body></html>; }
