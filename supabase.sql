-- Dán toàn bộ file này vào Supabase → SQL Editor → Run

create table if not exists public.scores (
  id         bigint generated always as identity primary key,
  name       text    not null check (char_length(name) between 1 and 20),
  score      integer not null check (score between 1 and 1000000),
  mode       text    not null check (mode in ('classic','time','hard')),
  created_at timestamptz not null default now()
);

create index if not exists scores_mode_score_idx on public.scores (mode, score desc);

-- Bật Row Level Security: không có policy thì không ai đụng được vào bảng
alter table public.scores enable row level security;

-- Ai cũng được XEM bảng xếp hạng
create policy "public can read scores" on public.scores
  for select to anon using (true);

-- Ai cũng được THÊM điểm (không cho sửa / xóa)
create policy "public can add scores" on public.scores
  for insert to anon with check (true);

grant select, insert on public.scores to anon;
