
import type { Metadata } from "next";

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
  return <>{children}</>;
}
