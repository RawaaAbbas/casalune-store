# Casalune

A fictional luxury fashion store built as a portfolio project: a fast, cached storefront plus a full admin experience that lets the owner manage products, pictures and the header menu without touching code.

**Live demo:** https://casalune-store.vercel.app

> Casalune is a made-up brand. No real brand names, logos or photos are used. The visual style is inspired by minimalist luxury fashion sites.

## What it does

**Storefront**

- Product grid with sorting and a 3 / 4 / 6 column view
- Product pages with breadcrumbs, a shopping cart and a wishlist
- The cart and the wishlist are saved to your account when you sign in, so they follow you from one device to another. A cart built as a guest is merged into your account the first time you sign in
- Header mega menu with seven sections. After you open a page from the menu, the browser's back button brings the menu back open
- Collection pages: every menu link (a section, a category or an item, for example `/collections/bags`) opens a page with the products placed there
- Sign in with email and password, or with Facebook

**Admin (only for users with the `admin` role)**

- Add, edit and delete products, with picture upload. Each product gets a section and can also be placed on a specific menu entry with the "Where it belongs" choice
- Edit the whole header menu (sections, categories, items and pictures) from `/admin/menus`
- Edit and Delete buttons under every product, and an Add product link, shown on the storefront to the admin only
- Pictures are stored in Vercel Blob and removed automatically when a product or menu entry is deleted or its picture is replaced

## How it works

- **Next.js 16** (App Router) with **Cache Components**: pages are prerendered, and the admin-only parts stream in afterwards, so visitors always get the fast static version
- Data is read with `"use cache"` and cache tags. After every admin change the matching tag is refreshed, so edits show up immediately
- Every admin change is a server action that checks the admin role on the server, so hiding a button is never the only protection
- The server also checks that a product's section is one of the known menu sections before saving it
- Sessions are signed JWT cookies (`jose`), and the role is checked against the database on every admin request
- Cart and wishlist sync: guests keep their items in the browser. On the first sign-in on a device they are merged into the account (the larger quantity per product wins). After that the account is the source of truth, and each change is saved through a server action that ignores guests

## Tech stack

Next.js 16, React 19, TypeScript, Tailwind CSS v4, PostgreSQL (Neon), Vercel Blob, Vercel.

Database tables: `users`, `oauth_accounts`, `wishlist_items`, `cart_items`, `products`, `menu_entries`.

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

## Pictures

All pictures are placeholders: AI-generated or free to use. They are not real product photos.

## Author

Built by [Rawaa Abbas](https://github.com/RawaaAbbas).
