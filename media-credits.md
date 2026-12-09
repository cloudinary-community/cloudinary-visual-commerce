# Media sources and credits

**Active source:** Caroline Levison's [PGW v2 draft](https://docs.google.com/document/d/1s_Cwil1qOGCrnXSv5nSBq222XX0-JY2MBWhFbEOE0gQ/edit), using Cloudinary's public `demo` environment. Her red-sneaker images replace the earlier electric-car selection for Cookbook 3.

**Status:** Hero, studio and detail original URLs returned HTTP 200 / image/jpeg during read-only checks on December 9, 2026. Their response Content-Length values were 117501, 131077 and 262044 bytes respectively; all exposed Timing-Allow-Origin: *. These are source-response facts, not optimized measurements or savings. Intrinsic dimensions, checksums and account default optimizations remain to be inventoried. The UI reserves its own display space.

Public IDs are `docs/pgw_blog/red_sneaker/red_sneaker_1_three_quarter`, `docs/pgw_blog/red_sneaker/red_sneaker_7_studio` and `docs/pgw_blog/red_sneaker/red_sneaker_6_detail`. Exact URLs and reviewed alt descriptions are in `apps/storefront/lib/products.ts`. No upload, account copy, management transformation or rights-metadata change was performed. Additional angles, video and spin remain outside this checkpoint; 3D is optional only in Gallery.

Public availability is not a blanket redistribution license. Confirm publication/recording use and attribution with Caroline and the content owner before external handoff. Product copy is demonstrative, not a claim about price, material, stock, endorsement or conversion.

## Earlier source considered, not used by the active build

Use Cloudinary's public documentation and demo assets first. Consider an external source only for a specific media requirement that Cloudinary's own examples do not cover.

The [official Product Gallery documentation](https://cloudinary.com/documentation/product_gallery) presents the following media together in the `demo` product environment:

| Media | Documented selector | Intended use |
| --- | --- | --- |
| Product photos | Image tag `electric_car_product_gallery_demo` | Hero delivery, format/quality, responsive images and zoom |
| Product video | Video tag `electric_car_product_gallery_demo` | Poster, on-demand playback and streaming |
| Real 360 spin | Image tag `electric_car_360_product_gallery_demo` | Ordered spin loaded after viewer activation |

## Implementation records

Record the original Cloudinary source URL, cloud name, public ID, resource type, product association and any transformations for each selected asset. Credit Cloudinary's public Product Gallery example.

Inspect the full spin sequence, preserve its order and record the frame manifest. Check photo dimensions, video duration, poster selection and delivery behavior before reporting results.

Store the delivery configuration and media manifest alongside the implementation. Record measured outputs in the [first playbook's evidence folder](playbooks/01-rich-storefronts/evidence/README.md).
