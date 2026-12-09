import { ProductImage } from "@/components/product-image";
import { HERO_SIZES, type DeliveryMode } from "@/lib/delivery";
import { HERO_ASSET } from "@/lib/products";

export function ProductHero({ mode }: { mode: DeliveryMode }) {
  return <ProductImage key={`hero-${mode}`} asset={HERO_ASSET} mode={mode} sizes={HERO_SIZES} hero />;
}
