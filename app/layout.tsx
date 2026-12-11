import type { Metadata } from "next";
import { GoogleAnalytics } from "./components/google-analytics";
import {
  GoogleTagManager,
  GoogleTagManagerNoscript,
} from "./components/google-tag-manager";
import { MetaPixel, MetaPixelNoscript } from "./components/meta-pixel";
import { MetaPixelRouteView } from "./components/meta-pixel-route-view";
import "./globals.css";

export const metadata: Metadata = {
  title: "De la Idea a los Ingresos",
  description: "Convertí una idea en tu propio producto digital y aprendé a venderlo.",
  // Verificación del dominio en el Business de Meta (Seguridad de la marca -> Dominios).
  other: {
    "facebook-domain-verification": "hvcxx6s8urcfbtg0dw242lvq898i8e",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <GoogleTagManager />
        <GoogleAnalytics />
        <MetaPixel />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </head>
      <body className="antialiased">
        <GoogleTagManagerNoscript />
        <MetaPixelNoscript />
        <MetaPixelRouteView />
        {children}
      </body>
    </html>
  );
}
