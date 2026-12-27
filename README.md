# Bechedaw frontend

Bechedaw is a project demo for buying and selling secondhand goods across Bangladesh. Visitors can browse approved listings, filter by category, condition, location and price, and contact the marketplace team.

[Live demo](https://bechedaw.netlify.app/) · [Frontend repository](https://github.com/brinto-swe/bechedaw-frontend) · [Backend repository](https://github.com/brinto-swe/bechedaw-backend)

## Features by role

- **Buyer** — Save listings, place orders, confirm delivery and review verified purchases after delivery. Buyers who chose Sell at registration can apply to become Sellers with a business description and supporting document.
- **Seller** — Create, edit and remove listings, mark paid orders shipped, and view earnings and reviews. Material edits send listings back for approval.
- **Admin** — Manage users and categories, decide Seller applications, moderate and feature listings, moderate reviews, and inspect orders, payments, analytics and contact messages.

Buyers and Sellers can edit their profiles and photos. Signed-in users can ask the Gemini shopping assistant for listing suggestions when the service is configured.

## Demo Accounts

The evaluator receives the credentials privately. Sign in at [Bechedaw login](https://bechedaw.netlify.app/login) with the account for the role you want to test.

| Role | Dashboard | Example task |
| --- | --- | --- |
| Buyer | `/dashboard/buyer` | Save a listing or check an order |
| Seller | `/dashboard/seller` | Review My listings or check paid orders |
| Admin | `/dashboard/admin` | Review a pending listing or Seller application |

## Local setup

Use Node.js 22 or later and npm. Start the [Express backend](https://github.com/brinto-swe/bechedaw-backend) first. In the frontend directory, copy `.env.example` to `.env.local` and replace the placeholders below.

```dotenv
NEXT_PUBLIC_AUTH_BASE_URL=<browser-facing frontend origin>
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=<public Cloudinary cloud name>
BECHEDAW_API_ORIGIN=<local Express origin>
```

The first two names come from `.env.example`. The optional local proxy target `BECHEDAW_API_ORIGIN` comes from `next.config.ts`. For the default ports, use the frontend origin on localhost port 3000 and the backend origin on localhost port 5000. Set the backend’s `FRONTEND_ORIGIN` and `BETTER_AUTH_URL` to the frontend origin when using this proxy. Use origins without trailing slashes.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production build, stop the dev server and run:

```sh
npm run typecheck
npm run build
npm start
```

## Deployment and checkout

Netlify builds the Next.js app with `npm run build`. Set `NEXT_PUBLIC_AUTH_BASE_URL` to the [Netlify site](https://bechedaw.netlify.app/) at build time. When `NETLIFY=true`, Next.js forwards `/api/*` to the [Vercel backend](https://bechedaw-sooty.vercel.app/). This keeps the session cookie on the frontend origin. Browser and server dashboard requests obtain a short-lived JWT from `/api/auth/token` and send it with the session cookie.

Checkout opens SSLCommerz’s sandbox for test payments only. The backend controls sandbox availability, payment verification and redirects back to Buyer order details. Keep payment credentials on the server.

## Key packages

`next`, `react`, `react-dom`, `typescript`, `better-auth`, `tailwindcss`, `@base-ui/react`, `lucide-react` and `recharts`.

## Production checks

The Netlify proxy returned HTTP 200 for `/api/health` and `/api/auth/jwks`, and HTTP 401 for `/api/auth/token` without a session. Local tests covered role checks and dashboard redirects.

**Still unverified in production** — Email and Google login through each role’s dashboard, Seller and listing approvals, uploads, Gemini recommendations, sandbox checkout and payment return, shipping and delivery, reviews, and Contact submission.
