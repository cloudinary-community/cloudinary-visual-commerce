// Starts the product video on pages without a framework: the plain HTML
// example and Cookbook 2's review route. Next.js pages call mount() from
// the LazyProductVideo client component instead.
import { mount } from "./player.js";

for (const root of document.querySelectorAll("[data-product-video]")) {
  if (root instanceof HTMLElement && root.querySelector("[data-video-stage]")) void mount(root);
}
