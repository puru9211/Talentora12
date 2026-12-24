
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Talentora USA | Find Your Next Opportunity",
  description:
    "Discover professional job opportunities across the United States.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
