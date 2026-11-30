# SIMS storefront frontend

This project runs the supplied storefront snapshot in Next.js App Router. The homepage keeps the captured HTML, responsive theme CSS, images, fonts and widget scripts. Tailwind supplies the shared layout classes and the browser-side cart, quick view, and search suggestion layouts. The original storefront segments are in app/snapshot and saved assets are in public/simsng.com.

## Run locally

Open this folder in VS Code. Use Node.js 20.9 or newer, then run:

```powershell
npm install
npm run dev
```

Open http://localhost:3000. Use npm run build to verify a production build.

The supplied source contains one homepage and its assets. Search suggestions, product quick view, and the cart use the saved product data. Cart items stay in the browser. Account sign-in, newsletter signup, and checkout require their own services.
