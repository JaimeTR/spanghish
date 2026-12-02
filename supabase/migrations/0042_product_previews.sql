-- 0042_product_previews.sql
-- Vista previa de los productos: video opcional e imágenes de muestra (la primera
-- se ve entera; el resto se muestra bloqueado en la web hasta comprar).
--   * Las imágenes de muestra van al bucket público content-media (products/<uuid>.<ext>),
--     igual que la portada: súbelas ya reducidas o con marca de agua.
--   * list_shop_products() devuelve también video_url y preview_paths.

alter table public.products
  add column video_url text check (video_url is null or (video_url ~ '^https://' and char_length(video_url) <= 300)),
  add column preview_paths text[] not null default '{}' check (cardinality(preview_paths) <= 8);

drop function public.list_shop_products();

create function public.list_shop_products()
returns table (
  slug text,
  name_es text,
  name_en text,
  summary_es text,
  summary_en text,
  price_cents integer,
  compare_at_cents integer,
  cover_path text,
  cover_width smallint,
  cover_height smallint,
  has_file boolean,
  video_url text,
  preview_paths text[]
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.slug, p.name_es, p.name_en, p.summary_es, p.summary_en, p.price_cents, p.compare_at_cents,
         p.cover_path, p.cover_width, p.cover_height, (p.file_path is not null), p.video_url, p.preview_paths
  from public.products p
  where p.status = 'published'
  order by p.created_at, p.slug;
$$;

comment on function public.list_shop_products() is 'Productos publicados para la tienda de la web (sin la ruta del archivo).';
revoke execute on function public.list_shop_products() from public, anon, authenticated, service_role;
grant execute on function public.list_shop_products() to anon, authenticated;
