# Sample media

The storefront uses red-sneaker sample images hosted in Cloudinary's public `demo` environment. Both delivery modes use the same source images.

| View | Cloudinary sample |
| --- | --- |
| Three-quarter | [red_sneaker_1_three_quarter](https://res.cloudinary.com/demo/image/upload/docs/pgw_blog/red_sneaker/red_sneaker_1_three_quarter) |
| Studio | [red_sneaker_7_studio](https://res.cloudinary.com/demo/image/upload/docs/pgw_blog/red_sneaker/red_sneaker_7_studio) |
| Detail | [red_sneaker_6_detail](https://res.cloudinary.com/demo/image/upload/docs/pgw_blog/red_sneaker/red_sneaker_6_detail) |

The [source manifest](apps/storefront/lib/products.ts) lists public IDs, alternative text and observed baseline file sizes. Each image is 1,000 × 1,000 pixels. Public access is not a redistribution license; use images you have permission to publish in your storefront.

The product video example delivers the electric-car clip from Cloudinary’s [Product Gallery sample](https://cloudinary.com/documentation/product_gallery). All video modes use [the same clip](https://res.cloudinary.com/demo/video/upload/v1541410675/Product%20gallery%20demo/Rich%20content/Video/electric_car_video.mp4). The poster comes from the clip, and the [WebVTT track](apps/storefront/public/product-video/electric-car.vtt) describes its silent visuals.
