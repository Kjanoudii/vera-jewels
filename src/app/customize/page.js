export const dynamic = 'force-dynamic'

import Header from "@/components/layout/Header";
import CustomizeBuilder from "./CustomizeBuilder";

export const metadata = { title: "Customize — Vera Jewels" };

export default function CustomizePage() {
  return (
    <>
      <Header />
      <CustomizeBuilder />
    </>
  );
}
