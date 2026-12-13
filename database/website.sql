-- Website-only data. The investor portal and its authorisation are unchanged.
create table public.website_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.website_admins enable row level security;
grant select on public.website_admins to authenticated;
create policy website_admin_self on public.website_admins for select to authenticated using (user_id = (select auth.uid()));

create table public.website_enquiries (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique,
  name text not null check (length(btrim(name)) between 1 and 120),
  email text not null check (length(email) <= 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  message text not null check (length(btrim(message)) between 1 and 5000),
  source text not null default 'contact' check (length(source) <= 300),
  status text not null default 'new' check (status in ('new','read','replied','archived')),
  notes text not null default '' check (length(notes) <= 5000),
  created_at timestamptz not null default now()
);
create index website_enquiries_created on public.website_enquiries(created_at desc);
create index website_enquiries_email on public.website_enquiries(lower(email), created_at desc);
alter table public.website_enquiries enable row level security;
revoke all on public.website_enquiries from anon, authenticated;
grant select, update on public.website_enquiries to authenticated;
create policy website_enquiries_admin_read on public.website_enquiries for select to authenticated using (exists(select 1 from public.website_admins where user_id=(select auth.uid())));
create policy website_enquiries_admin_update on public.website_enquiries for update to authenticated using (exists(select 1 from public.website_admins where user_id=(select auth.uid()))) with check (exists(select 1 from public.website_admins where user_id=(select auth.uid())));

-- Public submission endpoint: insert only, no access to the inbox or arbitrary status.
create function public.website_submit_enquiry(p_submission_id uuid,p_name text,p_email text,p_message text,p_source text default 'contact') returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_submission_id is null or p_name is null or p_email is null or p_message is null
    or length(btrim(p_name)) not between 1 and 120 or length(p_email)>254
    or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or length(btrim(p_message)) not between 1 and 5000 or length(coalesce(p_source,''))>300 then
    raise exception 'Please check the form fields.' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(lower(btrim(p_email)),0));
  if exists(select 1 from public.website_enquiries where submission_id=p_submission_id) then return; end if;
  if (select count(*) from public.website_enquiries where lower(email)=lower(btrim(p_email)) and created_at>now()-interval '1 hour')>=5 then
    raise exception 'Please wait before sending another enquiry.' using errcode='P0001';
  end if;
  insert into public.website_enquiries(submission_id,name,email,message,source)
  values(p_submission_id,btrim(p_name),lower(btrim(p_email)),btrim(p_message),coalesce(p_source,'contact'));
end;
$$;
revoke all on function public.website_submit_enquiry(uuid,text,text,text,text) from public;
grant execute on function public.website_submit_enquiry(uuid,text,text,text,text) to anon,authenticated;

create table public.website_apartments (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{2,100}$'),
  name text not null check (length(btrim(name)) between 1 and 160),
  description text not null check (length(description) between 1 and 6000),
  location text not null default 'Скопје, Северна Македонија' check (length(location) between 1 and 200),
  bedrooms integer not null check (bedrooms between 1 and 20),
  bathrooms integer not null check (bathrooms between 1 and 20),
  area numeric not null check (area>0 and area<=100000),
  stay text not null check (stay in ('short','long','sale')),
  price numeric check (price>=0 and price<=1000000000),
  image text not null default '' check (image='' or image ~ '^https://' or image ~ '^/homepage/assets/[a-zA-Z0-9._-]+$'),
  tile integer not null default 0 check (tile between 0 and 11),
  published boolean not null default false,
  catalog_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.website_apartments enable row level security;
grant select on public.website_apartments to anon;
grant select,insert,update,delete on public.website_apartments to authenticated;
create policy website_apartments_public on public.website_apartments for select to anon,authenticated using (published);
create policy website_apartments_admin on public.website_apartments for all to authenticated using (exists(select 1 from public.website_admins where user_id=(select auth.uid()))) with check (exists(select 1 from public.website_admins where user_id=(select auth.uid())));
create function public.website_stamp_apartment() returns trigger language plpgsql set search_path='' as $$ begin new.updated_at=now(); return new; end; $$;
create trigger website_apartment_updated before update on public.website_apartments for each row execute function public.website_stamp_apartment();

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('website-apartments','website-apartments',true,5242880,array['image/jpeg','image/png','image/webp','image/avif']);
create policy website_images_admin_insert on storage.objects for insert to authenticated with check (bucket_id='website-apartments' and exists(select 1 from public.website_admins where user_id=(select auth.uid())));
create policy website_images_admin_select on storage.objects for select to authenticated using (bucket_id='website-apartments' and exists(select 1 from public.website_admins where user_id=(select auth.uid())));
create policy website_images_admin_delete on storage.objects for delete to authenticated using (bucket_id='website-apartments' and exists(select 1 from public.website_admins where user_id=(select auth.uid())));
