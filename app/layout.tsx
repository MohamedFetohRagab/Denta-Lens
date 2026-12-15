import Navbar from "@/components/Ui/Navbar";
import { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "DentaLens",
    template: "%s | DentaLens",
  },
  icons: { icon: "/dentalens.svg" },
};
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-full flex flex-col bg-cream pt-24">
        <Navbar />
        <main className="px-4">{children}</main>
      </body>
    </html>
  );
}
