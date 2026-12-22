# Revora frontend

React 19, Vite 7, Tailwind CSS 4 and React Router 7. Includes marketplace browsing, authentication, selling, buyer/seller orders, wishlist and category administration screens. Image uploads use the backend Cloudinary endpoint.

Use Node.js 22.12+ or a supported newer LTS.

```bash
npm ci
npm run dev
```

Default API: `http://localhost:8080/api`. Copy `.env.example` to `.env` to override `VITE_API_URL`. Run `npm run build` for a production bundle.

See the [project overview](../README.md) and [API reference](../docs/API.md).
