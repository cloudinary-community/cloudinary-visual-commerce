# Lazy-load and stream product video with Cloudinary

Show a poster first so shoppers can choose whether to watch. Use the [Cloudinary Video Player embed guide](https://cloudinary.com/documentation/video_player_how_to_embed) to defer the player until click or viewport entry.

1. Prepare a sized poster and captions where needed. Give the player accessible controls.
2. Choose an MP4 with width breakpoints or an adaptive stream. Configure and test them separately so you can see which file or rendition is selected.
3. Inspect requests and transferred bytes before and after activation. Compare with eager loading to see whether the player or media competes with the product image.

See [image delivery](03-image-speed.md) to prioritize the hero, and [image-to-video](02-image-to-video.md) if you need a clip for the product.
