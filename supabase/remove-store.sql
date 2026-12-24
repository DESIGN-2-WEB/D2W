-- =====================================================================
-- OPTIONAL. Removes the old shop from a database that was set up for it.
-- This permanently deletes all products and orders. Export anything you
-- want to keep first (Table Editor → table → Export).
-- Messages and admin accounts are not touched.
-- Product photos stay in Storage: delete the product-images bucket from
-- the Storage page in Supabase if you don't need them.
-- =====================================================================
drop function if exists public.place_order(jsonb, jsonb);
drop table if exists public.order_items;
drop table if exists public.orders;
drop table if exists public.products;
