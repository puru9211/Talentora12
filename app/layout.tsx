import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Talentora USA | Professional Job Search",
  description:
    "Discover professional opportunities across the United States with Talentora.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}