# Sample media

The storefront uses red-sneaker sample images hosted in Cloudinary's public `demo` environment. Both delivery modes use the same source images.

| View | Cloudinary sample |
| --- | --- |
| Three-quarter | [red_sneaker_1_three_quarter](https://res.cloudinary.com/demo/image/upload/docs/pgw_blog/red_sneaker/red_sneaker_1_three_quarter) |
| Studio | [red_sneaker_7_studio](https://res.cloudinary.com/demo/image/upload/docs/pgw_blog/red_sneaker/red_sneaker_7_studio) |
| Detail | [red_sneaker_6_detail](https://res.cloudinary.com/demo/image/upload/docs/pgw_blog/red_sneaker/red_sneaker_6_detail) |

The [source manifest](apps/storefront/lib/products.ts) lists public IDs, alternative text and observed baseline file sizes. Each image is 1,000 × 1,000 pixels. Public access is not a redistribution license; use images you have permission to publish in your storefront.

The product video example delivers a [four-second turn of the same red sneaker](https://res.cloudinary.com/demo-article-projects/video/upload/f_auto:video,q_auto/v1797888706/visual-commerce/image-to-video/sneaker-review-edit.mp4), made for the image-to-video cookbook from the sample’s side and rear images. The poster is the video’s first frame, delivered with `so_0`, and the [WebVTT track](apps/storefront/public/product-video/sneaker-turn.vtt) describes its silent visuals.

The adaptive streaming example delivers a [33-second detail tour of the same sneaker](https://res.cloudinary.com/demo-article-projects/video/upload/f_auto:video,q_auto/v1797974354/visual-commerce/lazy-load-stream-video/sneaker-detail-tour.mp4), assembled from the sample’s seven product images and the four-second turn, with no audio. Its [WebVTT track](apps/storefront/public/product-video/sneaker-detail-tour.vtt) describes each shot.
