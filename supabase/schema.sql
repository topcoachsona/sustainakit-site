-- =====================================================================================
--  SustainaKit Toolkit – Supabase database
--  Run this whole file once in Supabase → SQL Editor → New query → Run.
--  Then run seed.sql (module texts and tests). Both files can be run again safely.
-- =====================================================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;          -- not exposed through the API
revoke all on schema private from public, anon, authenticated;

-- ---------------------------------------------------------------- settings / secrets
create table if not exists private.settings (
  key   text primary key,
  value text not null
);
insert into private.settings (key, value) values
  ('pass_pct', '70'),                                                  -- pass mark for a certificate
  ('secret',   encode(extensions.gen_random_bytes(32), 'hex'))         -- for completion codes and visitor hashes
on conflict (key) do nothing;

create or replace function private.setting(k text) returns text
language sql stable security definer set search_path = '' as $$
  select value from private.settings where key = k
$$;

-- ---------------------------------------------------------------- tables
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        text not null default 'learner' check (role in ('learner', 'teacher')),
  country     text not null default '' check (length(country) <= 2),
  school      text not null default '' check (length(school) <= 200),
  lang        text not null default 'en' check (lang in ('en', 'sk', 'es', 'it', 'el')),
  consent_at  timestamptz,
  created_at  timestamptz not null default now()
);

-- Project partners who may see statistics and edit the Toolkit texts.
--   manager: everything (all languages, statistics, exports with e-mail addresses, staff list)
--   editor:  edits the texts of one language (lang) and sees anonymous statistics
create table if not exists public.staff (
  user_id  uuid primary key references auth.users (id) on delete cascade,
  role     text not null check (role in ('manager', 'editor')),
  lang     text check (lang in ('en', 'sk', 'es', 'it', 'el')),
  added_at timestamptz not null default now()
);

-- Module texts per language. html replaces the module card on toolkit.html (null = the English text built into the page);
-- quiz holds the self-assessment test WITH the answer key, so it is never readable through the API.
create table if not exists public.modules (
  module      int  not null check (module between 1 and 4),
  lang        text not null check (lang in ('en', 'sk', 'es', 'it', 'el')),
  title       text,
  html        text,
  quiz        jsonb,
  activities  jsonb,
  updated_at  timestamptz not null default now(),
  updated_by  uuid references auth.users (id) on delete set null,
  primary key (module, lang)
);

create table if not exists public.results (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  user_id     uuid references auth.users (id) on delete cascade,   -- null = test taken without an account
  module      int not null,
  lang        text not null,
  score       numeric(5,1) not null,
  max_score   int not null,
  pct         int not null,
  passed      boolean not null,
  prole       text,
  country     text,
  answers     jsonb
);
alter table public.results alter column user_id drop not null;   -- databases created before the tests were opened to everyone
create index if not exists results_user_idx on public.results (user_id, module);
create index if not exists results_created_idx on public.results (created_at);

-- Usage events. No cookies and no IP addresses are stored: "visitor" is a hash of IP + browser + day that changes daily.
create table if not exists public.events (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  event       text not null,
  activity    text not null default '',
  module      int  not null default 0,
  lang        text not null default 'en',
  page        text not null default '',
  visitor     text not null,
  user_id     uuid references auth.users (id) on delete set null,
  prole       text,
  country     text
);
create index if not exists events_created_idx on public.events (created_at);
create index if not exists events_dedupe_idx on public.events (visitor, event, activity, created_at);

-- ---------------------------------------------------------------- privileges and row level security
alter table public.profiles enable row level security;
alter table public.staff    enable row level security;
alter table public.modules  enable row level security;
alter table public.results  enable row level security;
alter table public.events   enable row level security;

revoke all on public.profiles, public.staff, public.modules, public.results, public.events from anon, authenticated;

-- Profiles: everyone sees and edits only their own (role, country, school, language).
grant select on public.profiles to authenticated;
grant update (role, country, school, lang) on public.profiles to authenticated;
drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Staff: a partner can see their own staff row (the site uses it to show the Admin link).
grant select on public.staff to authenticated;
drop policy if exists "own staff row" on public.staff;
create policy "own staff row" on public.staff for select to authenticated using (user_id = (select auth.uid()));

-- Modules: public texts, but never the quiz column (the answer key).
grant select (module, lang, title, html, activities, updated_at) on public.modules to anon, authenticated;
drop policy if exists "modules are public" on public.modules;
create policy "modules are public" on public.modules for select to anon, authenticated using (true);

-- Results: participants see their own; they are written only by submit_test().
grant select on public.results to authenticated;
drop policy if exists "own results" on public.results;
create policy "own results" on public.results for select to authenticated using (user_id = (select auth.uid()));

-- Events: no direct access at all; written by track_event(), read by admin_stats().

-- ---------------------------------------------------------------- new account → profile
create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, role, country, school, lang, consent_at)
  values (
    new.id,
    case when m->>'role' = 'teacher' then 'teacher' else 'learner' end,
    left(upper(coalesce(m->>'country', '')), 2),
    left(coalesce(m->>'school', ''), 200),
    case when m->>'lang' in ('en', 'sk', 'es', 'it', 'el') then m->>'lang' else 'en' end,
    case when (m->>'consent')::boolean then now() end
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

-- ---------------------------------------------------------------- helpers
create or replace function private.staff_role() returns text
language sql stable security definer set search_path = '' as $$
  select role from public.staff where user_id = auth.uid()
$$;

create or replace function private.staff_lang() returns text
language sql stable security definer set search_path = '' as $$
  select lang from public.staff where user_id = auth.uid()
$$;

create or replace function private.require_staff() returns text
language plpgsql stable security definer set search_path = '' as $$
declare r text := private.staff_role();
begin
  if r is null then raise exception 'Not allowed' using errcode = '42501'; end if;
  return r;
end $$;

create or replace function private.completion_code(uid uuid, m int) returns text
language sql stable security definer set search_path = '' as $$
  select 'SK-M' || m || '-' || upper(substr(encode(extensions.hmac(uid::text || '|' || m, private.setting('secret'), 'sha256'), 'hex'), 1, 6))
$$;

-- Anonymous visitor code: a hash of IP + browser + day. It changes daily and the IP address is not stored.
create or replace function private.visitor_hash() returns text
language sql stable security definer set search_path = '' as $$
  select left(encode(extensions.digest(
           split_part(coalesce(h->>'cf-connecting-ip', h->>'x-real-ip', h->>'x-forwarded-for', ''), ',', 1)
           || '|' || coalesce(h->>'user-agent', '') || '|' || current_date || '|' || private.setting('secret'), 'sha256'), 'hex'), 24)
  from (select nullif(current_setting('request.headers', true), '')::json as h) x
$$;

-- The quiz for a language, falling back to English.
create or replace function private.quiz_row(m int, l text) returns public.modules
language sql stable security definer set search_path = '' as $$
  select * from public.modules where module = m and quiz is not null and lang in (l, 'en')
  order by (lang = l) desc limit 1
$$;

-- ---------------------------------------------------------------- public API (RPC)

-- Test questions WITHOUT answers and feedback.
create or replace function public.get_quiz(p_module int, p_lang text default 'en') returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare r public.modules; qs jsonb;
begin
  r := private.quiz_row(p_module, p_lang);
  if r.module is null then return null; end if;
  select coalesce(jsonb_agg(
           case when q->>'type' = 'card' then q - 'a' - 'fb' - 'key' else q - 'a' - 'fb' end
           order by ord), '[]'::jsonb)
    into qs
    from jsonb_array_elements(r.quiz->'questions') with ordinality as t(q, ord);
  return jsonb_build_object(
    'module', r.module, 'lang', r.lang,
    'title', r.quiz->>'title', 'intro', r.quiz->>'intro', 'about', r.quiz->>'about',
    'pass', private.setting('pass_pct')::int,
    'questions', qs);
end $$;

-- Score a test on the server. Open to everyone: without an account the result is saved anonymously (score only,
-- no answers), for the statistics. Existing accounts still get the result saved to the account.
-- One point per question; partial credit for categorising / ordering / matching; card tasks are not scored.
create or replace function public.submit_test(p_module int, p_lang text, p_answers jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  r public.modules;
  q jsonb; ans jsonb; i int := 0;
  typ text; n int := 0; ok numeric := 0; missing int := 0;
  items jsonb := '[]'::jsonb; item jsonb;
  answered boolean; is_right boolean; part numeric; v text; e jsonb; exp jsonb; g boolean;
  cnt int; good int; per jsonb; wrong jsonb; labels jsonb; names jsonb; nm jsonb; s text;
  score numeric; pct int; passed boolean; saved boolean := false; attempt int := 0;
  prof public.profiles; pass int := private.setting('pass_pct')::int;
  vis text; code text;
begin
  r := private.quiz_row(p_module, p_lang);
  if r.module is null then raise exception 'Test not found' using errcode = 'P0002'; end if;
  if jsonb_typeof(p_answers) is distinct from 'array' then p_answers := '[]'::jsonb; end if;

  for q in select x from jsonb_array_elements(r.quiz->'questions') as t(x) loop
    typ := q->>'type';
    ans := p_answers->i;
    i := i + 1;
    if typ = 'card' then
      items := items || jsonb_build_array(jsonb_build_object('card', true, 'key', coalesce(q->>'key', '')));
      continue;
    end if;
    n := n + 1; is_right := false; part := null; answered := true;
    if typ in ('mc', 'tf') then
      s := case when ans is null or jsonb_typeof(ans) = 'null' then '' else ans #>> '{}' end;
      answered := s <> '';
      if typ = 'mc' then
        is_right := answered and s ~ '^\d+$' and s::int = (q->>'a')::int;
        item := jsonb_build_object('marks', jsonb_build_object('answer', (q->>'a')::int),
                                   'correct', jsonb_build_object('opt', (q->>'a')::int));
      else
        is_right := answered and lower(s) in ('true', 'false') and s::boolean = (q->>'a')::boolean;
        item := jsonb_build_object('marks', jsonb_build_object('answer', (q->>'a')::boolean),
                                   'correct', jsonb_build_object('tf', (q->>'a')::boolean));
      end if;
    else
      cnt := jsonb_array_length(q->'a'); good := 0; per := '[]'::jsonb; wrong := '[]'::jsonb;
      labels := case when typ = 'match' then q->'left' else q->'items' end;
      names  := case when typ = 'match' then null else q->'catnames' end;
      for j in 0 .. cnt - 1 loop
        v := case when jsonb_typeof(ans) = 'array' and jsonb_typeof(ans->j) in ('string', 'number') then ans->>j else '' end;
        e := q->'a'->j;
        exp := case when jsonb_typeof(e) = 'array' then e else jsonb_build_array(e) end;
        if v = '' then answered := false; end if;
        g := v <> '' and exists (select 1 from jsonb_array_elements_text(exp) as t(x) where x = v);
        per := per || to_jsonb(g);
        if g then
          good := good + 1;
        else
          select coalesce(jsonb_agg(coalesce(names->>x, x)), '[]'::jsonb) into nm from jsonb_array_elements_text(exp) as t(x);
          wrong := wrong || jsonb_build_array(jsonb_build_object('label', labels->>j, 'exp', nm));
        end if;
      end loop;
      is_right := good = cnt;
      part := case when cnt > 0 then good::numeric / cnt else 0 end;
      item := jsonb_build_object('marks', jsonb_build_object('rows', per),
                                 'correct', jsonb_build_object('good', good, 'count', cnt, 'wrong', wrong));
    end if;
    if not answered then missing := missing + 1; end if;
    ok := ok + case when is_right then 1 else coalesce(part, 0) end;
    if is_right then item := item - 'correct'; end if;
    items := items || jsonb_build_array(item || jsonb_build_object(
      'right', is_right, 'part', part, 'fb', coalesce(q->>'fb', '')));
  end loop;

  score  := round(ok, 1);
  pct    := case when n > 0 then round(ok / n * 100)::int else 0 end;
  passed := n > 0 and ok / n * 100 >= pass;

  if uid is null then
    vis := private.visitor_hash();
    code := 'SK-M' || p_module || '-' || upper(encode(extensions.gen_random_bytes(3), 'hex'));
    -- a whole class can share one address and browser, so only a very high number per day is not counted
    if missing = 0 and (select count(*) from public.events where visitor = vis and event = 'test_complete'
                        and created_at > now() - interval '1 day') < 300 then
      insert into public.results (user_id, module, lang, score, max_score, pct, passed)
      values (null, p_module, r.lang, score, n, pct, passed);
      insert into public.events (event, activity, module, lang, page, visitor)
      values ('test_complete', 'm' || p_module || '-test', p_module, r.lang, '', vis);
    end if;
  else
    code := private.completion_code(uid, p_module);
  end if;

  if uid is not null and missing = 0 then
    select * into prof from public.profiles where id = uid;
    insert into public.results (user_id, module, lang, score, max_score, pct, passed, prole, country, answers)
    values (uid, p_module, r.lang, score, n, pct, passed, prof.role, prof.country, p_answers);
    insert into public.events (event, activity, module, lang, page, visitor, user_id, prole, country)
    values ('test_complete', 'm' || p_module || '-test', p_module, r.lang, '', 'u:' || left(md5(uid::text), 16), uid, prof.role, prof.country);
    saved := true;
    select count(*) into attempt from public.results where user_id = uid and module = p_module;
  end if;

  return jsonb_build_object(
    'score', score, 'max', n, 'pct', pct, 'missing', missing, 'passed', passed, 'pass', pass,
    'saved', saved, 'attempt', attempt, 'items', items,
    'code', code);
end $$;

-- My results with completion codes (for the account page and certificates).
create or replace function public.my_results() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', id, 'created_at', created_at, 'module', module, 'lang', lang, 'score', score,
           'max', max_score, 'pct', pct, 'passed', passed,
           'code', private.completion_code(user_id, module)) order by created_at desc), '[]'::jsonb)
  from public.results where user_id = auth.uid()
$$;

-- Usage tracking. Called by the browser for downloads, videos, activities and test starts.
create or replace function public.track_event(p_event text, p_activity text default '', p_module int default 0,
                                              p_lang text default 'en', p_page text default '') returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  vis text; prof public.profiles;
begin
  if p_event not in ('visit', 'download', 'video_play', 'activity_start', 'activity_complete', 'lesson_run', 'test_start') then
    return;
  end if;
  p_activity := left(coalesce(p_activity, ''), 120);
  p_page := left(coalesce(p_page, ''), 120);
  if p_lang not in ('en', 'sk', 'es', 'it', 'el') then p_lang := 'en'; end if;
  if p_module is null or p_module not between 0 and 4 then p_module := 0; end if;
  vis := case when uid is not null then 'u:' || left(md5(uid::text), 16)
              else private.visitor_hash() end;
  -- visits: a whole class can share one address and browser, so each one counts, up to a very high number per day
  if p_event = 'visit' then
    if (select count(*) from public.events where visitor = vis and event = 'visit'
        and created_at > now() - interval '1 day') >= 300 then return; end if;
  -- the same visitor doing the same thing within 30 minutes is counted once
  elsif exists (select 1 from public.events where visitor = vis and event = p_event and activity = p_activity
             and created_at > now() - interval '30 minutes') then
    return;
  end if;
  if uid is not null then select * into prof from public.profiles where id = uid; end if;
  insert into public.events (event, activity, module, lang, page, visitor, user_id, prole, country)
  values (p_event, p_activity, p_module, p_lang, p_page, vis, uid, prof.role, prof.country);
end $$;

-- Delete my account and all my results (GDPR).
create or replace function public.delete_my_account() returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Not logged in' using errcode = '28000'; end if;
  delete from auth.users where id = auth.uid();
end $$;

-- ---------------------------------------------------------------- partner / admin API

-- Who am I in the admin area?
create or replace function public.admin_me() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('role', role, 'lang', lang) from public.staff where user_id = auth.uid()
$$;

-- Statistics for the reporting period with optional filters.
create or replace function public.admin_stats(p_from date default null, p_to date default null,
                                              p_lang text default null, p_country text default null,
                                              p_role text default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  f timestamptz := coalesce(p_from, date '2024-01-01');
  t timestamptz := coalesce(p_to, current_date) + interval '1 day';
  res jsonb;
begin
  perform private.require_staff();
  p_lang := nullif(p_lang, ''); p_country := nullif(p_country, ''); p_role := nullif(p_role, '');

  with p as (
    select pr.*, u.email_confirmed_at is not null as confirmed
      from public.profiles pr join auth.users u on u.id = pr.id
     where pr.created_at >= f and pr.created_at < t
       and (p_country is null or pr.country = p_country)
       and (p_role is null or pr.role = p_role)
       and (p_lang is null or pr.lang = p_lang)
  ), r as (
    select * from public.results
     where created_at >= f and created_at < t
       and (p_lang is null or lang = p_lang)
       and (p_country is null or country = p_country)
       and (p_role is null or prole = p_role)
  ), e as (
    select * from public.events
     where created_at >= f and created_at < t
       and (p_lang is null or lang = p_lang)
       and (p_country is null or country = p_country)
       and (p_role is null or prole = p_role)
  )
  select jsonb_build_object(
    'participants', jsonb_build_object(
        'total',     (select count(*) from p),
        'confirmed', (select count(*) from p where confirmed),
        'learners',  (select count(*) from p where role = 'learner'),
        'teachers',  (select count(*) from p where role = 'teacher'),
        'by_country', (select coalesce(jsonb_object_agg(c, n), '{}'::jsonb) from
                        (select coalesce(nullif(country, ''), '–') c, count(*) n from p group by 1) x),
        'by_lang',    (select coalesce(jsonb_object_agg(lang, n), '{}'::jsonb) from
                        (select lang, count(*) n from p group by 1) x),
        'active_learners', (select count(distinct user_id) from r where prole = 'learner'),
        'active_teachers', (select count(distinct user_id) from r where prole = 'teacher')),
    'tests', (select coalesce(jsonb_agg(x order by x.module), '[]'::jsonb) from (
        select m.module,
               (select count(*) from r where r.module = m.module) attempts,
               (select count(*) from r where r.module = m.module and user_id is null) anonymous,
               (select count(*) from r where r.module = m.module and passed) passed,
               (select round(avg(pct)) from r where r.module = m.module) avg_pct,
               (select count(*) from e where e.event = 'test_start' and e.module = m.module) starts
          from generate_series(1, 4) as m(module)) x),
    'events', (select coalesce(jsonb_agg(x order by x.event, x.total desc), '[]'::jsonb) from (
        select event, activity, max(module) module, count(*) total,
               count(*) filter (where user_id is null) anonymous,
               count(*) filter (where user_id is not null) logged_in,
               count(distinct visitor) visitors
          from e group by event, activity) x),
    'daily', (select coalesce(jsonb_agg(x order by x.day), '[]'::jsonb) from (
        select created_at::date as day, count(*) filter (where event = 'visit') visits,
               count(*) filter (where event = 'download') downloads,
               count(*) filter (where event in ('activity_start', 'activity_complete', 'lesson_run')) activities,
               count(*) filter (where event = 'test_complete') tests,
               count(distinct visitor) visitors
          from e group by 1) x)
  ) into res;
  return res;
end $$;

-- Raw data for CSV export. Participants (with e-mail addresses) only for managers.
create or replace function public.admin_export(p_kind text, p_from date default null, p_to date default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_role text := private.require_staff();
  f timestamptz := coalesce(p_from, date '2024-01-01');
  t timestamptz := coalesce(p_to, current_date) + interval '1 day';
  res jsonb;
begin
  if p_kind = 'participants' then
    if v_role <> 'manager' then raise exception 'Not allowed' using errcode = '42501'; end if;
    select coalesce(jsonb_agg(x order by x.registered), '[]'::jsonb) into res from (
      select u.email, p.role, p.country, p.school, p.lang, p.created_at registered,
             u.email_confirmed_at is not null confirmed, u.last_sign_in_at last_login,
             (select max(pct) from public.results r where r.user_id = p.id and module = 1) m1_best_pct,
             (select max(pct) from public.results r where r.user_id = p.id and module = 2) m2_best_pct,
             (select max(pct) from public.results r where r.user_id = p.id and module = 3) m3_best_pct,
             (select max(pct) from public.results r where r.user_id = p.id and module = 4) m4_best_pct,
             (select count(*) from public.results r where r.user_id = p.id) attempts
        from public.profiles p join auth.users u on u.id = p.id
       where p.created_at >= f and p.created_at < t) x;
  elsif p_kind = 'results' then
    select coalesce(jsonb_agg(x order by x.created_at), '[]'::jsonb) into res from (
      select r.created_at, case when v_role = 'manager' then u.email else left(md5(r.user_id::text), 10) end participant,
             r.module, r.lang, r.score, r.max_score, r.pct, r.passed, r.prole role, r.country
        from public.results r left join auth.users u on u.id = r.user_id
       where r.created_at >= f and r.created_at < t) x;
  elsif p_kind = 'events' then
    select coalesce(jsonb_agg(x order by x.created_at), '[]'::jsonb) into res from (
      select created_at, event, activity, module, lang, page, visitor,
             user_id is not null logged_in, prole role, country
        from public.events where created_at >= f and created_at < t) x;
  else
    raise exception 'Unknown export';
  end if;
  return res;
end $$;

-- Module texts in all languages (overview for the editor).
create or replace function public.admin_modules() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_staff();
  return (select coalesce(jsonb_agg(jsonb_build_object(
            'module', module, 'lang', lang, 'title', title,
            'has_html', html is not null, 'has_quiz', quiz is not null, 'has_activities', activities is not null,
            'updated_at', updated_at) order by module, lang), '[]'::jsonb) from public.modules);
end $$;

create or replace function public.admin_get_module(p_module int, p_lang text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare r public.modules;
begin
  perform private.require_staff();
  select * into r from public.modules where module = p_module and lang = p_lang;
  return jsonb_build_object('module', p_module, 'lang', p_lang, 'title', r.title, 'html', r.html,
                            'quiz', r.quiz, 'activities', r.activities, 'updated_at', r.updated_at);
end $$;

-- Save one module in one language. Editors may only change their own language.
create or replace function public.admin_save_module(p_module int, p_lang text, p_title text, p_html text,
                                                    p_quiz jsonb, p_activities jsonb) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare v_role text := private.require_staff();
begin
  if v_role <> 'manager' and p_lang is distinct from private.staff_lang() then
    raise exception 'You can edit only your own language.' using errcode = '42501';
  end if;
  if p_quiz is not null and jsonb_typeof(p_quiz->'questions') is distinct from 'array' then
    raise exception 'The test must be a JSON object with a "questions" list.';
  end if;
  insert into public.modules (module, lang, title, html, quiz, activities, updated_at, updated_by)
  values (p_module, p_lang, nullif(p_title, ''), nullif(p_html, ''), p_quiz, p_activities, now(), auth.uid())
  on conflict (module, lang) do update set
    title = excluded.title, html = excluded.html, quiz = excluded.quiz, activities = excluded.activities,
    updated_at = now(), updated_by = auth.uid();
end $$;

-- Staff list and management (managers only).
create or replace function public.admin_staff() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if private.require_staff() <> 'manager' then raise exception 'Not allowed' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('email', u.email, 'role', s.role, 'lang', s.lang, 'added_at', s.added_at)
           order by s.role, u.email), '[]'::jsonb)
          from public.staff s join auth.users u on u.id = s.user_id);
end $$;

create or replace function public.admin_set_staff(p_email text, p_role text, p_lang text default null) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid;
begin
  if private.require_staff() <> 'manager' then raise exception 'Not allowed' using errcode = '42501'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(p_email));
  if uid is null then raise exception 'No account with this e-mail. The partner must register on the site first.'; end if;
  if uid = auth.uid() then raise exception 'You cannot change your own role.'; end if;
  if p_role is null or p_role = '' then
    delete from public.staff where user_id = uid;
  else
    insert into public.staff (user_id, role, lang) values (uid, p_role, nullif(p_lang, ''))
    on conflict (user_id) do update set role = excluded.role, lang = excluded.lang;
  end if;
end $$;

-- ---------------------------------------------------------------- function privileges
revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on all functions in schema public from public;
grant execute on function public.get_quiz(int, text)                         to anon, authenticated;
grant execute on function public.track_event(text, text, int, text, text)    to anon, authenticated;
grant execute on function public.submit_test(int, text, jsonb)               to anon, authenticated;
grant execute on function public.my_results()                                to authenticated;
grant execute on function public.delete_my_account()                         to authenticated;
grant execute on function public.admin_me()                                  to authenticated;
grant execute on function public.admin_stats(date, date, text, text, text)   to authenticated;
grant execute on function public.admin_export(text, date, date)              to authenticated;
grant execute on function public.admin_modules()                             to authenticated;
grant execute on function public.admin_get_module(int, text)                 to authenticated;
grant execute on function public.admin_save_module(int, text, text, text, jsonb, jsonb) to authenticated;
grant execute on function public.admin_staff()                               to authenticated;
grant execute on function public.admin_set_staff(text, text, text)           to authenticated;
