import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "UGC Video Generator | AI Marketing Tool",
  description: "Generate professional UGC marketing videos with AI in seconds.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl" className="dark">
      <body className={`${inter.className} min-h-screen bg-background antialiased overflow-x-hidden`}>
        {children}
      </body>
    </html>
  );
}
