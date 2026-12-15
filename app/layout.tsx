import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "Sanjay Satish Shekar | Full Stack Developer",
  description:
    "Sanjay Satish Shekar is a software engineer focused on high-performance distributed systems and AI systems.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
      <Providers>
        {children}
      </Providers>
      </body>
    </html>
  );
}
