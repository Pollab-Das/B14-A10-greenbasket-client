import GreenBasket from "@/components/GreenBasket";
export const metadata = { title: "Dashboard — GreenBasket" };
export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  return <GreenBasket page="dashboard" section={section} />;
}
