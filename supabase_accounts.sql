-- Chạy file này SAU supabase.sql: Supabase → SQL Editor → dán → Run

-- 1) Gắn điểm với tài khoản (nếu có đăng nhập)
alter table public.scores
  add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete set null;

-- Khách (chưa đăng nhập) chỉ được gửi điểm KHÔNG gắn user_id, tránh mạo danh người khác
drop policy if exists "public can add scores" on public.scores;
create policy "public can add scores" on public.scores
  for insert to anon with check (user_id is null);

-- Người đã đăng nhập: xem bảng điểm + chỉ gửi điểm mang đúng user_id của mình
create policy "users can read scores" on public.scores
  for select to authenticated using (true);
create policy "users can add own scores" on public.scores
  for insert to authenticated with check (user_id = auth.uid());
grant select, insert on public.scores to authenticated;

-- 2) Hồ sơ người chơi: kỷ lục từng chế độ + cài đặt, mỗi người chỉ thấy hồ sơ của mình
create table if not exists public.profiles (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 20),
  best         jsonb not null default '{}'::jsonb,
  settings     jsonb not null default '{}'::jsonb,
  updated_at   timestamptz not null default now(),
  check (octet_length(best::text) < 1000 and octet_length(settings::text) < 1000)
);
alter table public.profiles enable row level security;

create policy "own profile read" on public.profiles
  for select to authenticated using (user_id = auth.uid());
create policy "own profile insert" on public.profiles
  for insert to authenticated with check (user_id = auth.uid());
create policy "own profile update" on public.profiles
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.profiles to authenticated;
