# NextJS Catalog

A product catalog web application built with Next.js. It supports a public catalog for customers and an admin dashboard for managing products, badges, and popularity metrics.

## What Is This? (Project Overview)

This project is an MVP catalog platform for sellers or resellers.

- Customers can browse products, search and filter the catalog, open product details, and place orders via WhatsApp.
- Admins can log in, create/edit/delete products, upload images, set badge thresholds, and monitor product popularity.
- Product popularity is computed from views, WhatsApp clicks, and admin rating, then converted into dynamic badges (for example: Hot, Trending, Popular).

## Tech Stack

- Frontend + Backend API: Next.js 14 (App Router)
- Language: TypeScript
- Styling: Tailwind CSS
- Database: PostgreSQL (Supabase-compatible)
- Authentication: JWT (HTTP-only cookie)
- Password hashing: bcryptjs
- Image hosting: Cloudinary
- Icons/animations: lucide-react, framer-motion

## Requirements

### Technical Requirements

- Node.js 18.17+ (recommended: latest LTS)
- npm 9+
- PostgreSQL database (Supabase is supported)
- Cloudinary account for image uploads

### Environment Variables

Create `.env.local` and configure:

- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: secret used for admin token signing
- `CLOUDINARY_CLOUD_NAME`: Cloudinary cloud name
- `CLOUDINARY_API_KEY`: Cloudinary API key
- `CLOUDINARY_API_SECRET`: Cloudinary API secret
- `NEXT_PUBLIC_WHATSAPP_NUMBER`: WhatsApp number for order links (international format, no `+`)

Note: The repository includes `.env.example` as a template. If your template uses `WHATSAPP_NUMBER`, add `NEXT_PUBLIC_WHATSAPP_NUMBER` too, because the product detail page reads the public variable.

## Stakeholders

- Business owner / seller: wants a clean catalog and lead generation via WhatsApp
- Admin / catalog manager: manages products, images, pricing, and badges
- End customer: discovers products and contacts seller quickly
- Engineering / maintainers: extend MVP with future features (accounts, cart, payments, analytics)

## Functions

### Public Features

- Hot products banner
- Grid/list toggle
- Search and multi-filtering (category, price range, badge)
- Product details page with image carousel, badges, popularity stats
- One-click WhatsApp order action

### Admin Features

- Admin login/logout
- Product CRUD
- Badge threshold management
- Metrics overview (top popular products)
- Image upload to Cloudinary

### API Functions

- `POST /api/login`: Admin login, sets `catalog_admin_token` cookie
- `POST /api/logout`: Clears admin auth cookie
- `GET /api/products`: List products with optional search/filter parameters
- `POST /api/products`: Create product (admin only)
- `GET /api/products/[id]`: Get single product
- `PUT /api/products/[id]`: Update product (admin only)
- `DELETE /api/products/[id]`: Delete product (admin only)
- `POST /api/popularity/[id]`: Increment `view` or `whatsapp` metric
- `GET /api/badges`: Get badge thresholds
- `POST /api/badges`: Update badge thresholds (admin only)
- `POST /api/upload`: Upload product image (admin only)

## How To Install

1. Clone the repository:

```bash
git clone <your-repo-url>
cd NextJS-Catalog
```

2. Install dependencies:

```bash
npm install
```

3. Create environment file:

```bash
cp .env.example .env.local
```

If you are on Windows PowerShell, use:

```powershell
Copy-Item .env.example .env.local
```

4. Fill `.env.local` with your real values.

5. Initialize the database schema:

- Open your PostgreSQL/Supabase SQL editor
- Run all SQL in `schema.sql`

6. Start development server:

```bash
npm run dev
```

7. Open in browser:

- `http://localhost:3000` (catalog)
- `http://localhost:3000/admin` (admin login)

## How To Use

### Customer Flow

1. Open the catalog page.
2. Search and filter products.
3. Open a product detail page.
4. Click "Order via WhatsApp" to contact the seller.

### Admin Flow

1. Log in from `/admin`.
2. Open dashboard (`/admin/dashboard`).
3. Add or edit products, including images.
4. Configure badge thresholds.
5. Monitor popularity metrics and top products.

## Default Seed Data Notes

`schema.sql` inserts:

- Default badge thresholds
- Default admin account (`admin@catalog.com`) with a seeded password hash

You should change admin credentials immediately in real deployments.

## Scripts

- `npm run dev`: run local development server
- `npm run build`: production build
- `npm run start`: start production server
- `npm run lint`: run lint checks

## Future Improvements

- Customer accounts
- Cart and checkout
- Payment integration
- Advanced analytics/reporting
- Server-side filtering/pagination for large catalogs
