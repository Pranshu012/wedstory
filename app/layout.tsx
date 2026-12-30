import { publicPath } from "@/lib/assets";
import type { CSSProperties } from "react";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/noto-sans-devanagari";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/great-vibes/400.css";
import "@fontsource/bodoni-moda/400.css";
import "@fontsource/bodoni-moda/500.css";
import "@fontsource/lora/400.css";
import "./globals.css";
import "./invitation.css";
import "./workspace.css";
import "./hours.css";
import "./rooftops.css";
import "./register.css";
import "./margin-trail.css";
import "./welcome.css";
import "./window-seat.css";
import "@fontsource/bodoni-moda/latin-500-italic.css";
import "@fontsource/noto-serif-devanagari/devanagari-500.css";
import "./tide.css";
import "./date-reveal.css";
import "./ivory.css";
import "./jasmine.css";
import "@fontsource-variable/noto-sans-gujarati";
import "./baraat.css";
import "./garba.css";
import "./bells.css";
import "./lake.css";
import "./rain.css";
import "./sun.css";
import "./ocean.css";
import "./wild.css";
import "./cinema.css";
import "./delivery.css";
import "./comparison.css";
import "./home.css";
import "./showroom.css";
import "./contacts.css";
import { brand } from "@/lib/brand";
export const viewport: Viewport = { interactiveWidget: "resizes-content" };
export const metadata: Metadata = {
  metadataBase: new URL(brand.url),
  title: { default: brand.name, template: "%s | " + brand.name },
  description: brand.description,
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        style={
          {
            "--sun-night": "url(" + publicPath("/art/sun-night.webp") + ")",
            "--art-lake": "url(" + publicPath("/art/lake.webp") + ")",
            "--art-flowers": "url(" + publicPath("/art/flowers.webp") + ")",
          } as CSSProperties
        }
      >
        {children}
      </body>
    </html>
  );
}
