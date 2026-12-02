# BuyPC Laptop Store

Run the store with Node.js 20.9 or newer.

```powershell
npm install
npm run dev
```

Open http://localhost:3000 for the store or http://localhost:3000/admin to manage the catalog. Read the generated BUYPC_ADMIN_PASSWORD in .env.local to sign in. If you change it, restart the server. Keep this file private.

In the admin dashboard, add a brand, then list a laptop with its model and price. Specifications and a laptop photo are optional. Upload a JPG, PNG, or WebP up to 5 MB. Uploads are stored in the laptop-photos folder inside the catalog directory. Published brands and laptops appear in the storefront.

The store runs on a single Node.js instance with a writable catalog directory. The catalog is saved in data/laptops.json by default. Set BUYPC_CATALOG_DIR to use a different persistent folder. Use HTTPS and set BUYPC_SECURE_COOKIES=true when hosting the store publicly. The cart is stored in each shopper's browser and can be shared with BuyPC on WhatsApp.
