# Casalune

A fictional luxury fashion store built as a portfolio project: a fast, cached storefront plus a full admin experience that lets the owner manage products, pictures and the header menu without touching code.

**Live demo:** https://casalune-store.vercel.app

> Casalune is a made-up brand. No real brand names, logos or photos are used. The visual style is inspired by minimalist luxury fashion sites.

## What it does

**Storefront**

- Product grid with sorting and a 3 / 4 / 6 column view
- Product pages, shopping cart and wishlist (the wishlist syncs to your account when you sign in)
- Header mega menu with seven sections
- Section pages: every menu link opens its section (for example `/collections/bags`) with the products placed there
- Sign in with email and password, or with Facebook

**Admin (only for users with the `admin` role)**

- Add, edit and delete products, with picture upload and a section for each product
- Edit the whole header menu (sections, categories, items and pictures) from `/admin/menus`
- Edit and Delete buttons under every product, and an Add product link, shown on the storefront to the admin only
- Pictures are stored in Vercel Blob and removed automatically when a product or menu entry is deleted or its picture is replaced

## How it works

- **Next.js 16** (App Router) with **Cache Components**: pages are prerendered, and the admin-only parts stream in afterwards, so visitors always get the fast static version
- Data is read with `"use cache"` and cache tags. After every admin change the matching tag is refreshed, so edits show up immediately
- Every admin change is a server action that checks the admin role on the server, so hiding a button is never the only protection
- The server also checks that a product's section is one of the known menu sections before saving it
- Sessions are signed JWT cookies (`jose`), and the role is checked against the database on every admin request

## Tech stack

Next.js 16, React 19, TypeScript, Tailwind CSS v4, PostgreSQL (Neon), Vercel Blob, Vercel.

Database tables: `users`, `oauth_accounts`, `wishlist_items`, `products`, `menu_entries`.

## Run it locally

Requirements: Node.js 20.9 or newer and a PostgreSQL database (Neon works well).

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Create a `.env.local` file in the project root with:
   - `DATABASE_URL`: your PostgreSQL connection string
   - `SESSION_SECRET`: a long random string
   - `BLOB_READ_WRITE_TOKEN`: from a Vercel Blob store
   - the Facebook app credentials, if you want to test Facebook sign-in

   Never commit this file.

3. Start the dev server and open http://localhost:3000:

   ```bash
   npm run dev
   ```

## Known limitations

- The Facebook app is in development mode, so only accounts added to the app can sign in
- Inside a section, menu categories and items all open the same section page. Filtering by category is not built yet

## Pictures

All pictures are placeholders: AI-generated or free to use. They are not real product photos.

## Author

Built by [Rawaa Abbas](https://github.com/RawaaAbbas).
