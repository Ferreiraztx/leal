This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3001](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Simulador 3D

The home page includes a 3D viewer with ready-made, textured GLB assets for three wardrobe styles (classic white, oak with sage fabric panels, and sliding doors), a TV rack, a kitchen cabinet, and a desk. Visitors can rotate each model, view its reference dimensions, and transfer the selection to the quote form. On compatible mobile devices over HTTPS, the AR camera view shows the selected model at its reference size and can save the selection to the quote. Each option is a static model: colors and furniture details cannot be changed after selection, and final measurements and specifications must be confirmed with Leal.

The Mint GLB assets are from its free furniture library and are published under CC0 1.0: [Bedroom Wardrobe](https://mint.gg/free-3d-models/bedroom-wardrobe), [TV Stand Cabinet](https://mint.gg/free-3d-models/tv-stand-cabinet), [Kitchen Cabinet](https://mint.gg/free-3d-models/kitchen-cabinet), and [Wooden Office Desk](https://mint.gg/free-3d-models/wooden-office-desk). The additional [LINEA 120 textile-panel wardrobe](https://www.innerscene.com/tools/library/3d-parts/linea-120-textile-panel-wardrobe-d7898f5e) and [sliding-door wardrobe](https://www.innerscene.com/tools/library/3d-parts/sliding-door-wardrobe-original-interior-furnishing-36f92e08) are from Innerscene's CC0 library. Model scales are set to their displayed reference dimensions. These are 3D references, not scans of specific physical products.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
