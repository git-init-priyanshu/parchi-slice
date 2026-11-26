import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Parchi: one live caller turn",
  description: "Speech to text, intent, danger-sign check and decision for one caller sentence.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
