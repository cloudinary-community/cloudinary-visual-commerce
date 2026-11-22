# Cloudinary Visual Commerce

Code, playbooks and implementation cookbooks for richer retail experiences with Cloudinary.

**Status:** Repository foundation. Article drafts, application code, live demos and measurements will be added as each feature is built and verified.

## Start here

The first piece is **Rich Storefronts That Convert More**: one leader-facing article supported by one storefront demo. Companion cookbooks will explain individual features through code.

- [First playbook](playbooks/01-rich-storefronts/README.md)
- [Storefront application plan](apps/storefront/README.md)
- [Media sources and credits](media-credits.md)

## Campaign index

| Playbook | Repository status |
| --- | --- |
| [1. Rich Storefronts That Convert More](playbooks/01-rich-storefronts/README.md) | Outlines prepared; implementation planned |
| 2. Shoot Once, Sell Everywhere | Planned |
| 3. Photoshoot to Product Page in Hours | Planned |
| 4. On Brand, Whoever Made It | Planned |
| 5. The Right Visual for Every Shopper | Planned |
| 6. Get Found When AI Does the Shopping | Planned |

Only the first playbook has an active repository link. Add the other pieces as work begins.

## Structure

```text
apps/
  storefront/                    Shared Next.js demo
playbooks/
  01-rich-storefronts/
    article.md                   Leader article outline
    cookbooks/                   Focused implementation outlines
    evidence/                    Measured results and captures
media-credits.md                 Sources, rights and attribution
```

Cookbooks will link to their exact implementation, demo route and verification steps. Share the storefront and product catalog across the first playbook's examples. Extract shared packages when multiple applications actually need them.

## Workspace

Use Node.js 24 and pnpm 10.34.5.

```bash
pnpm install --frozen-lockfile
```

The workspace currently contains planning files and no application dependencies. Runnable development and build commands will be documented when the storefront is scaffolded.

## Editorial planning

The [campaign roadmap](https://docs.google.com/document/d/1IdK-QHx1NXRwjTjd5hbeSzvxcNkvKBTiMMnemQHz_cg/edit?usp=drivesdk) is the source of truth for deadlines. The [first editorial brief](https://docs.google.com/document/d/1QKMVk6GxAP4m6v5JG008golI_AA56mdhztRrVh7tSe8/edit?usp=drivesdk) holds the detailed scope and research; Google Docs access may be required.

The existing [Nuxt Variant Gallery](https://github.com/musebe/cloudinary-variant-gallery) remains a separate project and can be referenced where relevant.
