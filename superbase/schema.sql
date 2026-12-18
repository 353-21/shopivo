-- SHOPIVO initial multi-vendor schema
-- Run in Supabase SQL Editor after creating a project.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
    full_name text,
      role text not null default 'seller' check (role in ('seller','admin')),
        created_at timestamptz not null default now()
        );

        create table if not exists public.stores (
          id uuid primary key default gen_random_uuid(),
            owner_id uuid not null references public.profiles(id) on delete cascade,
              name text not null,
                slug text not null unique,
                  description text default '',
                    logo_url text,
                      theme_color text not null default '#D4AF37',
                        created_at timestamptz not null default now()
                        );

                        create table if not exists public.products (
                          id uuid primary key default gen_random_uuid(),
                            store_id uuid not null references public.stores(id) on delete cascade,
                              name text not null,
                                description text default '',
                                  price numeric(12,2) not null check (price >= 0),
                                    stock integer not null default 0 check (stock >= 0),
                                      image_url text,
                                        category text,
                                          is_active boolean not null default true,
                                            created_at timestamptz not null default now()
                                            );

                                            create table if not exists public.orders (
                                              id uuid primary key default gen_random_uuid(),
                                                store_id uuid not null references public.stores(id),
                                                  customer_name text not null,
                                                    customer_email text,
                                                      customer_phone text not null,
                                                        shipping_address text not null,
                                                          payment_method text not null check (payment_method in ('cash_on_delivery','bank_transfer')),
                                                            payment_status text not null default 'pending',
                                                              status text not null default 'new' check (status in ('new','confirmed','preparing','shipped','completed','cancelled')),
                                                                total numeric(12,2) not null check (total >= 0),
                                                                  created_at timestamptz not null default now()
                                                                  );

                                                                  create table if not exists public.order_items (
                                                                    id uuid primary key default gen_random_uuid(),
                                                                      order_id uuid not null references public.orders(id) on delete cascade,
                                                                        product_id uuid references public.products(id) on delete set null,
                                                                          product_name text not null,
                                                                            quantity integer not null check (quantity > 0),
                                                                              unit_price numeric(12,2) not null check (unit_price >= 0)
                                                                              );

                                                                              create table if not exists public.coupons (
                                                                                id uuid primary key default gen_random_uuid(),
                                                                                  store_id uuid not null references public.stores(id) on delete cascade,
                                                                                    code text not null,
                                                                                      discount_percent integer not null check (discount_percent between 1 and 100),
                                                                                        active boolean not null default true,
                                                                                          expires_at timestamptz,
                                                                                            unique(store_id, code)
                                                                                            );

                                                                                            create table if not exists public.customers (
                                                                                              id uuid primary key default gen_random_uuid(),
                                                                                                store_id uuid not null references public.stores(id) on delete cascade,
                                                                                                  full_name text not null,
                                                                                                    email text,
                                                                                                      phone text,
                                                                                                        created_at timestamptz not null default now()
                                                                                                        );

                                                                                                        alter table public.profiles enable row level security;
                                                                                                        alter table public.stores enable row level security;
                                                                                                        alter table public.products enable row level security;
                                                                                                        alter table public.orders enable row level security;
                                                                                                        alter table public.order_items enable row level security;
                                                                                                        alter table public.coupons enable row level security;
                                                                                                        alter table public.customers enable row level security;

                                                                                                        create policy "profile owner reads own profile" on public.profiles
                                                                                                        for select to authenticated using (id = auth.uid());
                                                                                                        create policy "profile owner updates own profile" on public.profiles
                                                                                                        for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

                                                                                                        create policy "public can view stores" on public.stores
                                                                                                        for select using (true);
                                                                                                        create policy "seller manages own store" on public.stores
                                                                                                        for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

                                                                                                        create policy "public views active products" on public.products
                                                                                                        for select using (is_active = true);
                                                                                                        create policy "seller manages products in own store" on public.products
                                                                                                        for all to authenticated using (
                                                                                                          exists(select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid())
                                                                                                          ) with check (
                                                                                                            exists(select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid())
                                                                                                            );

                                                                                                            create policy "seller views own store orders" on public.orders
                                                                                                            for select to authenticated using (
                                                                                                              exists(select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid())
                                                                                                              );
                                                                                                              create policy "seller updates own store orders" on public.orders
                                                                                                              for update to authenticated using (
                                                                                                                exists(select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid())
                                                                                                                ) with check (
                                                                                                                  exists(select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid())
                                                                                                                  );

                                                                                                                  create policy "seller views own order items" on public.order_items
                                                                                                                  for select to authenticated using (
                                                                                                                    exists(select 1 from public.orders o join public.stores s on s.id=o.store_id
                                                                                                                      where o.id=order_id and s.owner_id=auth.uid())
                                                                                                                      );

                                                                                                                      create policy "seller manages own coupons" on public.coupons
                                                                                                                      for all to authenticated using (
                                                                                                                        exists(select 1 from public.stores s where s.id=store_id and s.owner_id=auth.uid())
                                                                                                                        ) with check (
                                                                                                                          exists(select 1 from public.stores s where s.id=store_id and s.owner_id=auth.uid())
                                                                                                                          );

                                                                                                                          create policy "seller manages own customers" on public.customers
                                                                                                                          for all to authenticated using (
                                                                                                                            exists(select 1 from public.stores s where s.id=store_id and s.owner_id=auth.uid())
                                                                                                                            ) with check (
                                                                                                                              exists(select 1 from public.stores s where s.id=store_id and s.owner_id=auth.uid())
                                                                                                                              );

                                                                                                                              -- IMPORTANT:
                                                                                                                              -- Public checkout order creation should be implemented through a server-side
                                                                                                                              -- API/RPC that validates product prices, stock and store ownership.
                                                                                                                              -- Do not expose the Supabase service-role key in browser code.


                                                                                                                              -- ============================================================================
                                                                                                                              -- SHOPIVO EXTENSIONS (Auth Trigger, Admin RLS, Storage & Safe Checkout RPC)
                                                                                                                              -- ============================================================================

                                                                                                                              -- 1. Helper: check if current user is admin without triggering RLS recursion
                                                                                                                              create or replace function public.is_admin()
                                                                                                                              returns boolean
                                                                                                                              language sql
                                                                                                                              security definer
                                                                                                                              set search_path = public
                                                                                                                              stable
                                                                                                                              as $$
                                                                                                                                select exists (
                                                                                                                                    select 1 from public.profiles
                                                                                                                                        where id = auth.uid() and role = 'admin'
                                                                                                                                          );
                                                                                                                                          $$;

                                                                                                                                          -- 2. Auto-create profile on auth.users signup (always defaults to 'seller')
                                                                                                                                          create or replace function public.handle_new_user()
                                                                                                                                          returns trigger
                                                                                                                                          language plpgsql
                                                                                                                                          security definer
                                                                                                                                          set search_path = public
                                                                                                                                          as $$
                                                                                                                                          begin
                                                                                                                                            insert into public.profiles (id, full_name, role)
                                                                                                                                              values (
                                                                                                                                                  new.id,
                                                                                                                                                      coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
                                                                                                                                                          'seller'
                                                                                                                                                            )
                                                                                                                                                              on conflict (id) do nothing;
                                                                                                                                                                return new;
                                                                                                                                                                end;
                                                                                                                                                                $$;

                                                                                                                                                                drop trigger if exists on_auth_user_created on auth.users;
                                                                                                                                                                create trigger on_auth_user_created
                                                                                                                                                                  after insert on auth.users
                                                                                                                                                                    for each row execute procedure public.handle_new_user();

                                                                                                                                                                    -- Prevent users from escalating their own role via profile update
                                                                                                                                                                    create or replace function public.prevent_role_escalation()
                                                                                                                                                                    returns trigger
                                                                                                                                                                    language plpgsql
                                                                                                                                                                    security definer
                                                                                                                                                                    set search_path = public
                                                                                                                                                                    as $$
                                                                                                                                                                    begin
                                                                                                                                                                      if new.role is distinct from old.role and not public.is_admin() then
                                                                                                                                                                          raise exception 'Rol değişikliği yalnızca yönetici tarafından yapılabilir.';
                                                                                                                                                                            end if;
                                                                                                                                                                              return new;
                                                                                                                                                                              end;
                                                                                                                                                                              $$;

                                                                                                                                                                              drop trigger if exists trg_prevent_role_escalation on public.profiles;
                                                                                                                                                                              create trigger trg_prevent_role_escalation
                                                                                                                                                                                before update on public.profiles
                                                                                                                                                                                  for each row execute procedure public.prevent_role_escalation();

                                                                                                                                                                                  -- 3. Admin read/manage policies (separated from seller policies)
                                                                                                                                                                                  drop policy if exists "admin reads all profiles" on public.profiles;
                                                                                                                                                                                  create policy "admin reads all profiles" on public.profiles
                                                                                                                                                                                  for select to authenticated using (public.is_admin());

                                                                                                                                                                                  drop policy if exists "admin manages all stores" on public.stores;
                                                                                                                                                                                  create policy "admin manages all stores" on public.stores
                                                                                                                                                                                  for all to authenticated using (public.is_admin()) with check (public.is_admin());

                                                                                                                                                                                  drop policy if exists "admin manages all products" on public.products;
                                                                                                                                                                                  create policy "admin manages all products" on public.products
                                                                                                                                                                                  for all to authenticated using (public.is_admin()) with check (public.is_admin());

                                                                                                                                                                                  drop policy if exists "admin views all orders" on public.orders;
                                                                                                                                                                                  create policy "admin views all orders" on public.orders
                                                                                                                                                                                  for select to authenticated using (public.is_admin());

                                                                                                                                                                                  drop policy if exists "admin views all order items" on public.order_items;
                                                                                                                                                                                  create policy "admin views all order items" on public.order_items
                                                                                                                                                                                  for select to authenticated using (public.is_admin());

                                                                                                                                                                                  drop policy if exists "admin views all customers" on public.customers;
                                                                                                                                                                                  create policy "admin views all customers" on public.customers
                                                                                                                                                                                  for select to authenticated using (public.is_admin());

                                                                                                                                                                                  -- 4. Safe public checkout RPC (validates price, stock, store ownership & decrements stock)
                                                                                                                                                                                  create or replace function public.create_order(
                                                                                                                                                                                    p_store_id uuid,
                                                                                                                                                                                      p_customer_name text,
                                                                                                                                                                                        p_customer_email text,
                                                                                                                                                                                          p_customer_phone text,
                                                                                                                                                                                            p_shipping_address text,
                                                                                                                                                                                              p_payment_method text,
                                                                                                                                                                                                p_items jsonb
                                                                                                                                                                                                )
                                                                                                                                                                                                returns uuid
                                                                                                                                                                                                language plpgsql
                                                                                                                                                                                                security definer
                                                                                                                                                                                                set search_path = public
                                                                                                                                                                                                as $$
                                                                                                                                                                                                declare
                                                                                                                                                                                                  v_order_id uuid;
                                                                                                                                                                                                    v_total numeric(12,2) := 0;
                                                                                                                                                                                                      v_item jsonb;
                                                                                                                                                                                                        v_product record;
                                                                                                                                                                                                          v_qty integer;
                                                                                                                                                                                                          begin
                                                                                                                                                                                                            if not exists (select 1 from public.stores where id = p_store_id) then
                                                                                                                                                                                                                raise exception 'Mağaza bulunamadı.';
                                                                                                                                                                                                                  end if;

                                                                                                                                                                                                                    if p_payment_method not in ('cash_on_delivery', 'bank_transfer') then
                                                                                                                                                                                                                        raise exception 'Geçersiz ödeme yöntemi.';
                                                                                                                                                                                                                          end if;

                                                                                                                                                                                                                            if jsonb_array_length(p_items) = 0 then
                                                                                                                                                                                                                                raise exception 'Sepet boş olamaz.';
                                                                                                                                                                                                                                  end if;

                                                                                                                                                                                                                                    -- Create initial order with total 0 (recomputed below)
                                                                                                                                                                                                                                      insert into public.orders (
                                                                                                                                                                                                                                          store_id, customer_name, customer_email, customer_phone,
                                                                                                                                                                                                                                              shipping_address, payment_method, status, total
                                                                                                                                                                                                                                                ) values (
                                                                                                                                                                                                                                                    p_store_id, p_customer_name, p_customer_email, p_customer_phone,
                                                                                                                                                                                                                                                        p_shipping_address, p_payment_method, 'new', 0
                                                                                                                                                                                                                                                          ) returning id into v_order_id;

                                                                                                                                                                                                                                                            -- Validate each item, lock row, decrement stock, insert order_item
                                                                                                                                                                                                                                                              for v_item in select * from jsonb_array_elements(p_items)
                                                                                                                                                                                                                                                                loop
                                                                                                                                                                                                                                                                    v_qty := (v_item ->> 'quantity')::integer;
                                                                                                                                                                                                                                                                        if v_qty is null or v_qty <= 0 then
                                                                                                                                                                                                                                                                              raise exception 'Geçersiz ürün adedi.';
                                                                                                                                                                                                                                                                                  end if;

                                                                                                                                                                                                                                                                                      select * into v_product
                                                                                                                                                                                                                                                                                          from public.products
                                                                                                                                                                                                                                                                                              where id = (v_item ->> 'product_id')::uuid
                                                                                                                                                                                                                                                                                                    and store_id = p_store_id
                                                                                                                                                                                                                                                                                                          and is_active = true
                                                                                                                                                                                                                                                                                                              for update;

                                                                                                                                                                                                                                                                                                                  if not found then
                                                                                                                                                                                                                                                                                                                        raise exception 'Ürün bulunamadı veya bu mağazaya ait değil.';
                                                                                                                                                                                                                                                                                                                            end if;

                                                                                                                                                                                                                                                                                                                                if v_product.stock < v_qty then
                                                                                                                                                                                                                                                                                                                                      raise exception 'Yetersiz stok: %', v_product.name;
                                                                                                                                                                                                                                                                                                                                          end if;

                                                                                                                                                                                                                                                                                                                                              update public.products
                                                                                                                                                                                                                                                                                                                                                  set stock = stock - v_qty
                                                                                                                                                                                                                                                                                                                                                      where id = v_product.id;

                                                                                                                                                                                                                                                                                                                                                          insert into public.order_items (
                                                                                                                                                                                                                                                                                                                                                                order_id, product_id, product_name, quantity, unit_price
                                                                                                                                                                                                                                                                                                                                                                    ) values (
                                                                                                                                                                                                                                                                                                                                                                          v_order_id, v_product.id, v_product.name, v_qty, v_product.price
                                                                                                                                                                                                                                                                                                                                                                              );

                                                                                                                                                                                                                                                                                                                                                                                  v_total := v_total + (v_product.price * v_qty);
                                                                                                                                                                                                                                                                                                                                                                                    end loop;

                                                                                                                                                                                                                                                                                                                                                                                      update public.orders set total = v_total where id = v_order_id;

                                                                                                                                                                                                                                                                                                                                                                                        -- Upsert customer record for the store
                                                                                                                                                                                                                                                                                                                                                                                          insert into public.customers (store_id, full_name, email, phone)
                                                                                                                                                                                                                                                                                                                                                                                            values (p_store_id, p_customer_name, p_customer_email, p_customer_phone);

                                                                                                                                                                                                                                                                                                                                                                                              return v_order_id;
                                                                                                                                                                                                                                                                                                                                                                                              end;
                                                                                                                                                                                                                                                                                                                                                                                              $$;

                                                                                                                                                                                                                                                                                                                                                                                              grant execute on function public.create_order(uuid, text, text, text, text, text, jsonb) to anon, authenticated;

                                                                                                                                                                                                                                                                                                                                                                                              -- 5. Storage bucket for product & store logo images
                                                                                                                                                                                                                                                                                                                                                                                              insert into storage.buckets (id, name, public)
                                                                                                                                                                                                                                                                                                                                                                                              values ('shopivo-images', 'shopivo-images', true)
                                                                                                                                                                                                                                                                                                                                                                                              on conflict (id) do nothing;

                                                                                                                                                                                                                                                                                                                                                                                              drop policy if exists "Public can view shopivo images" on storage.objects;
                                                                                                                                                                                                                                                                                                                                                                                              create policy "Public can view shopivo images" on storage.objects
                                                                                                                                                                                                                                                                                                                                                                                              for select using (bucket_id = 'shopivo-images');

                                                                                                                                                                                                                                                                                                                                                                                              drop policy if exists "Authenticated users can upload shopivo images" on storage.objects;
                                                                                                                                                                                                                                                                                                                                                                                              create policy "Authenticated users can upload shopivo images" on storage.objects
                                                                                                                                                                                                                                                                                                                                                                                              for insert to authenticated
                                                                                                                                                                                                                                                                                                                                                                                              with check (
                                                                                                                                                                                                                                                                                                                                                                                                bucket_id = 'shopivo-images'
                                                                                                                                                                                                                                                                                                                                                                                                  and (storage.foldername(name))[1] = auth.uid()::text
                                                                                                                                                                                                                                                                                                                                                                                                  );

                                                                                                                                                                                                                                                                                                                                                                                                  drop policy if exists "Users can delete own shopivo images" on storage.objects;
                                                                                                                                                                                                                                                                                                                                                                                                  create policy "Users can delete own shopivo images" on storage.objects
                                                                                                                                                                                                                                                                                                                                                                                                  for delete to authenticated
                                                                                                                                                                                                                                                                                                                                                                                                  using (
                                                                                                                                                                                                                                                                                                                                                                                                    bucket_id = 'shopivo-images'
                                                                                                                                                                                                                                                                                                                                                                                                      and (storage.foldername(name))[1] = auth.uid()::text
                                                                                                                                                                                                                                                                                                                                                                                                      );
                                                                                                                                                                                                                                                                                                                                                                                                      