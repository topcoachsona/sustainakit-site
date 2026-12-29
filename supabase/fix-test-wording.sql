-- SustainaKit: wording of the online tests aligned with the Toolkit (English, Modules 1 and 2).
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run. Safe to run again.

update public.modules set quiz = (replace(replace(quiz::text,
    'where students, teachers and kitchen staff', 'where learners, teachers and kitchen staff'),
    'Involving students, teachers and staff', 'Involving learners, teachers and staff'))::jsonb, updated_at = now()
where module = 1 and lang = 'en';

update public.modules set quiz = (replace(replace(replace(replace(replace(replace(replace(quiz::text,
    '(Annex 1A)', '(Annex 2-1A)'),
    'culinary professionals and students contribute', 'culinary professionals and learners contribute'),
    'while students only follow', 'while learners only follow'),
    'Students are responsible for sustainability', 'Learners are responsible for sustainability'),
    'while students apply responsible', 'while learners apply responsible'),
    'involve kitchen staff or students.', 'involve kitchen staff or learners.'),
    'example and students actively', 'example and learners actively'))::jsonb, updated_at = now()
where module = 2 and lang = 'en';

-- Check: both rows must show old_wording = 0.
select module,
  (select count(*) from regexp_matches(quiz::text, 'Annex 1A|[Ss]tudents', 'g')) as old_wording
from public.modules where lang = 'en' and module in (1, 2) order by module;
