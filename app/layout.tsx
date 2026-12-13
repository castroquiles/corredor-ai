import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/figtree";
import "./globals.css";
import { AppProvider } from "@/components/app";
import { Shell } from "@/components/shell";

export const metadata: Metadata = {
  title: "Corredor de IA de las Américas",
  description: "Fondos, becas, concursos y formación en IA para las Américas, con fuente y fecha de cierre.",
};
export const viewport: Viewport = { themeColor: "#0a1a30", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body><AppProvider><Shell>{children}</Shell></AppProvider></body>
    </html>
  );
}
