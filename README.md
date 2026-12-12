# Great Bear Inventory

**English** | [Русский](README.ru.md)

An unofficial, free browser-based inventory companion for **The Long Dark**. Keep track of supplies scattered across Great Bear Island and plan your next journey.

**[Open Great Bear Inventory](https://maksgre.github.io/Great-Bear-Inventory/)** · [Discussions](https://github.com/MaksGre/Great-Bear-Inventory/discussions)

Current version: **0.13.0**

## Features

- Inventory organized by region, shelter and storage location.
- Track quantities, weight, observed item condition and inventory dates; edit supplies directly on item cards.
- Island-wide search, category and location filters, grid and list views.
- Survival day tracking and estimated item decay when confirmed rates and observations are available.
- Shelter facilities: workbenches, stoves, forges, beds and more.
- Illustrated item catalog, item details, decay reference, survival tips and favorites.
- Statistics by weight, category, shelter and item condition.
- Multiple independent sandboxes with switching, renaming and archiving.
- Russian and English interface, with localized artwork for selected items.

## Data and backups

No registration is required for local inventory management. Changes are stored in the browser using localStorage. JSON export is available for backups. The project also supports restoration from GitHub and automatic backups for the owner with a write-enabled token. Full two-way synchronization remains in development.

Keep a backup before clearing browser data. GitHub credentials must not be committed to the repository.

## Development

Built with React 19, TypeScript and Vite. Hosted on GitHub Pages.

```sh
npm install
npm run dev
npm run build
npm run preview
```

## Project structure

| Path | Purpose |
| --- | --- |
| `src/data/catalog.json` | Item catalog |
| `src/data/inventory.json` | Published inventory |
| `src/data/regions.json` | Regions |
| `src/main.tsx` | Main interface and icon mapping |
| `docs/item-screenshot-reference.json` | Item descriptions and screenshot-based reference data |
| `public/icons/items/` | Item artwork |

Item icons use 256 × 256 lossless WebP with transparent backgrounds as the target format. Fresh and cured variants have matching silhouettes and distinct textures.

## Project status

The catalog and illustrations are being expanded. Some item characteristics, decay rates and translations remain unverified or incomplete. Estimated condition is not a substitute for actual in-game observations.

Next steps include completing missing artwork, reviewing existing icons, verifying item data against the game and improving synchronization.

## Feedback and disclaimer

Suggestions and bug reports are welcome in [GitHub Discussions](https://github.com/MaksGre/Great-Bear-Inventory/discussions) or [Issues](https://github.com/MaksGre/Great-Bear-Inventory/issues).

This is an independent fan project, not affiliated with or endorsed by Hinterland Studio. The Long Dark and its game materials belong to their respective rights holders.
