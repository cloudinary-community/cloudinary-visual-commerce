import { ProductImage } from "@/components/product-image";
import { GRID_SIZES, type DeliveryMode } from "@/lib/delivery";
import type { ProductAsset } from "@/lib/products";

export function ResponsiveProductImage({ asset, mode }: { asset: ProductAsset; mode: DeliveryMode }) {
  return <ProductImage asset={asset} mode={mode} sizes={GRID_SIZES} />;
}
