import { Suspense } from "react";
import ShopPage from "../../../components/pages/ShopPage";

interface ShopRouteProps {
  params: Promise<{ category?: string[] }>;
}

export default async function Page({ params }: ShopRouteProps) {
  const { category } = await params;
  return (
    <Suspense fallback={null}>
      <ShopPage categorySlug={category?.[0]} />
    </Suspense>
  );
}
