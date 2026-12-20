import GreenBasket from "@/components/GreenBasket";
export const metadata = { title: "Product — GreenBasket" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <GreenBasket page="details" id={id} />;
}
