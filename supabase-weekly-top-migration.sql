-- Top produktet e javës: zgjidhen nga paneli i administrimit (Ballina).
alter table public.store_site_settings
  add column if not exists weekly_top jsonb not null default '[]'::jsonb;

alter table public.store_site_settings
  drop constraint if exists store_site_settings_weekly_top_array;
alter table public.store_site_settings
  add constraint store_site_settings_weekly_top_array
  check (jsonb_typeof(weekly_top) = 'array' and jsonb_array_length(weekly_top) <= 8);

notify pgrst, 'reload schema';
