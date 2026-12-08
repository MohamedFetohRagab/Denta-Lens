import "./globals.css";

import Navbar from "@/components/Ui/Navbar";
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-full flex flex-col bg-cream">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
