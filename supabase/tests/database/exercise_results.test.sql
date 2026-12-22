-- exercise_results.test.sql — puntos de los ejercicios de lección (0043)
begin;

create extension if not exists pgtap with schema extensions;

select plan(9);

insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at)
values
  ('e6000000-0000-4000-8000-0000000000c1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'e6-student1@test.local', '{}', '{}', now(), now()),
  ('e6000000-0000-4000-8000-0000000000c2', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'e6-student2@test.local', '{}', '{}', now(), now());
insert into public.students (id, profile_id, full_name, audience) values
  ('e6100000-0000-4000-8000-0000000000c1', 'e6000000-0000-4000-8000-0000000000c1', 'E6 Student One', 'adults'),
  ('e6100000-0000-4000-8000-0000000000c2', 'e6000000-0000-4000-8000-0000000000c2', 'E6 Student Two', 'adults');

insert into public.lessons (id, slug, kind, category, title_es, title_en, access_level, sort_order)
values
  ('e6200000-0000-4000-8000-000000000001', 'e6-abierta', 'article', 'foundations', 'E6', 'E6', 'account', 900),
  ('e6200000-0000-4000-8000-000000000002', 'e6-borrador', 'article', 'foundations', 'E6b', 'E6b', 'account', 901);
insert into public.lesson_blocks (id, lesson_id, position, kind, body_es, body_en, game_type, game_data)
values
  ('e6300000-0000-4000-8000-000000000001', 'e6200000-0000-4000-8000-000000000001', 10, 'game', 'Unir', 'Match', 'match',
   '{"items":[{"a":"uno","b":"one"},{"a":"dos","b":"two"},{"a":"tres","b":"three"}]}'),
  ('e6300000-0000-4000-8000-000000000002', 'e6200000-0000-4000-8000-000000000002', 10, 'game', 'Unir', 'Match', 'match',
   '{"items":[{"a":"uno","b":"one"},{"a":"dos","b":"two"}]}');
update public.lessons set status = 'published' where id = 'e6200000-0000-4000-8000-000000000001';

set local request.jwt.claims = '{"sub":"e6000000-0000-4000-8000-0000000000c1","role":"authenticated"}';
set local role authenticated;
select lives_ok($$ select public.save_exercise_result('e6300000-0000-4000-8000-000000000001', 2) $$, 'the student saves a result');
select lives_ok($$ select public.save_exercise_result('e6300000-0000-4000-8000-000000000001', 1) $$, 'a second attempt is accepted');
select results_eq($$ select score::int, total::int, attempts from public.lesson_exercise_results $$,
  $$ values (2, 3, 2) $$, 'the best score is kept and the total comes from the block');
select throws_ok($$ select public.save_exercise_result('e6300000-0000-4000-8000-000000000001', 4) $$,
  'P0001', 'invalid', 'a score above the total is rejected');
select throws_ok($$ select public.save_exercise_result('e6300000-0000-4000-8000-000000000002', 1) $$,
  'P0001', 'not_available', 'blocks of a draft lesson cannot be scored');
select throws_ok($$ insert into public.lesson_exercise_results (student_id, block_id, score, total) values ('e6100000-0000-4000-8000-0000000000c1', 'e6300000-0000-4000-8000-000000000001', 3, 3) $$,
  '42501', null, 'the student cannot write the table directly');
select throws_ok($$ update public.lesson_exercise_results set score = 3 $$, '42501', null, 'the student cannot update the table directly');

set local request.jwt.claims = '{"sub":"e6000000-0000-4000-8000-0000000000c2","role":"authenticated"}';
select is((select count(*)::int from public.lesson_exercise_results), 0, 'another student sees nothing');

reset role;
set local role anon;
select throws_ok($$ select public.save_exercise_result('e6300000-0000-4000-8000-000000000001', 1) $$, '42501', null, 'anonymous callers cannot save');

select * from finish();
rollback;
