# Cloudinary Visual Commerce

Code, playbooks and implementation cookbooks for richer retail experiences with Cloudinary.

**Status:** Cookbook 3 is being expanded on the [Netlify demo](https://cloudinary-visual-commerce.netlify.app) under Cloudinary Corporate Marketing: original/optimized product views, live measurements/export, detail inspection, failure/fix experiments and a plain-HTML alternative. The [verification record](playbooks/01-rich-storefronts/evidence/cookbook-03/verification.md) distinguishes tested features, published benchmarks and pending recordings.

## Start here

The first piece is **Rich Storefronts That Convert More**: one leader-facing article supported by one storefront demo. Companion cookbooks will explain individual features through code.

- [First playbook](playbooks/01-rich-storefronts/README.md)
- [Storefront application plan](apps/storefront/README.md)
- [Media sources and credits](media-credits.md)

## Campaign index

| Playbook | Repository status |
| --- | --- |
| [1. Rich Storefronts That Convert More](playbooks/01-rich-storefronts/README.md) | Cookbook 3 foundation verified locally; benchmarks follow |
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
npx pnpm@10.34.5 install --frozen-lockfile
npx pnpm@10.34.5 dev
```

Open http://127.0.0.1:3000 after installation succeeds. The generated application lockfile is included; preserve it for reproducible installs. Do not use the global pnpm 7 with this pnpm 10 workspace. The local folder's `cloudinary-media-portfolio` name is a workspace label, not the demo or repository title.

Root forwarding scripts: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm test:e2e`. Use the pinned pnpm version for all commands. See the [storefront notes](apps/storefront/README.md) and [foundation verification](playbooks/01-rich-storefronts/evidence/cookbook-03/verification.md).

## Hosting and repository handoff

The shared storefront is [deployed on Netlify](https://cloudinary-visual-commerce.netlify.app) under Cloudinary Corporate Marketing. The [site configuration](apps/storefront/netlify.toml), setup instructions and [verification record](playbooks/01-rich-storefronts/evidence/cookbook-03/verification.md) describe the tested monorepo and adapter setup. This is a foundation preview with `noindex`, not a finished cookbook or published benchmark.

The repository was transferred from `musebe` to [Cloudinary Community](https://github.com/cloudinary-community/cloudinary-visual-commerce) on December 9, 2026, preserving its name, commit history and public visibility. This is the canonical code location; Eugene retains push access. The local Git remote points to the organization repository. Keep media credits, the verified lockfile, reproduction instructions and cookbook evidence with the source. The first deploy was made through the CLI; automatic Git deployments still require connecting this repository to the existing Netlify project.

## Editorial planning

The updated [first editorial brief](https://docs.google.com/document/d/1QKMVk6GxAP4m6v5JG008golI_AA56mdhztRrVh7tSe8/edit?usp=drivesdk), [main outline and agreed comments](https://docs.google.com/document/d/1nJz6ZNQ7xcgSV5LqFUV87GhONo_P65Hg8FSuuPYd3eU/edit) define the current scope. The [campaign roadmap](https://docs.google.com/document/d/1IdK-QHx1NXRwjTjd5hbeSzvxcNkvKBTiMMnemQHz_cg/edit?usp=drivesdk) includes older dates and wording that need reconciliation, not a new publication commitment. Google Docs access may be required.
