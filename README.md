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

The home page includes a 3D viewer with ready-made, textured GLB assets for a wardrobe, TV rack, kitchen cabinet, and desk. Visitors can rotate each model, view its reference dimensions, and transfer the selection to the quote form. On compatible mobile devices over HTTPS, the WebXR camera view shows the selected model at its reference size and can save the selection to the quote. The assets are static models: colors and furniture details are not editable in the viewer, and final measurements and specifications must be confirmed with Leal.

The GLB assets are from Mint's free furniture library and are published under CC0 1.0: [Bedroom Wardrobe](https://mint.gg/free-3d-models/bedroom-wardrobe), [TV Stand Cabinet](https://mint.gg/free-3d-models/tv-stand-cabinet), [Kitchen Cabinet](https://mint.gg/free-3d-models/kitchen-cabinet), and [Wooden Office Desk](https://mint.gg/free-3d-models/wooden-office-desk). Their embedded node scales were adjusted to plausible reference sizes. The models are 3D references, not scans of specific physical products.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
