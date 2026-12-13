-- Run this migration in Supabase SQL Editor to allow checkout totals to include delivery.
-- It updates only the orders table and its public insert policy; it does not change products.
alter table public.orders
  add column if not exists shipping_fee numeric(10, 2) not null default 0
  check (shipping_fee >= 0 and shipping_fee <= 10000);

drop policy if exists "Public can submit orders" on public.orders;
create policy "Public can submit orders"
  on public.orders for insert to anon, authenticated
  with check (
    status = 'I ri'
    and customer ->> 'country' in ('Kosovë', 'Shqipëri', 'Maqedoni')
    and (
      shipping_fee = 0
      or shipping_fee = case customer ->> 'country'
        when 'Kosovë' then 2
        when 'Shqipëri' then 5
        when 'Maqedoni' then 5
        else -1
      end
    )
    and total = case customer ->> 'country'
      when 'Kosovë' then 2
      when 'Shqipëri' then 5
      when 'Maqedoni' then 5
      else -1
    end + (
      select coalesce(sum((item ->> 'price')::numeric * (item ->> 'quantity')::integer), 0)
      from jsonb_array_elements(items) as item
    )
    and not exists (
      select 1
      from jsonb_array_elements(items) as item
      where coalesce(item ->> 'quantity', '') !~ '^[1-9][0-9]{0,2}$'
        or not exists (
          select 1
          from public.store_products as product
          where product.name = item ->> 'name'
            and product.price = (item ->> 'price')::numeric
            and product.active
            and product.stock >= (item ->> 'quantity')::integer
        )
    )
  );
