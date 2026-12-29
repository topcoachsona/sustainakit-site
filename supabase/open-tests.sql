-- =====================================================================================
--  SustainaKit – open the self-assessment tests to everyone, without an account, and count visits.
--  For a database that is already running: Supabase → SQL Editor → New query, paste this file, Run (once).
--  It deletes nothing: existing accounts and results stay. It can be run again safely.
--  A new database does not need this file, schema.sql already contains the same definitions.
-- =====================================================================================
begin;

alter table public.results alter column user_id drop not null;

create or replace function private.visitor_hash() returns text
language sql stable security definer set search_path = '' as $$
  select left(encode(extensions.digest(
           split_part(coalesce(h->>'cf-connecting-ip', h->>'x-real-ip', h->>'x-forwarded-for', ''), ',', 1)
           || '|' || coalesce(h->>'user-agent', '') || '|' || current_date || '|' || private.setting('secret'), 'sha256'), 'hex'), 24)
  from (select nullif(current_setting('request.headers', true), '')::json as h) x
$$;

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

revoke execute on function private.visitor_hash() from public, anon, authenticated;
grant execute on function public.submit_test(int, text, jsonb) to anon, authenticated;

commit;
