-- 0043_lesson_exercise_results.sql
-- Puntos de los ejercicios de las lecciones (preguntas y juegos): la mejor puntuación
-- de cada alumno en cada bloque.
--
--   * Solo se escribe desde save_exercise_result(): el total lo calcula la base a partir
--     del bloque y se guarda la mejor puntuación. Los aciertos los informa el navegador
--     (es práctica, no un examen; para evaluar están los tests).
--   * Lectura: el propio alumno, su tutor, la docente de su grupo y administración.
--   * Las tarjetas (flashcards) no puntúan: no se responden.

create table public.lesson_exercise_results (
  student_id uuid not null references public.students (id) on delete cascade,
  block_id uuid not null references public.lesson_blocks (id) on delete cascade,
  score smallint not null check (score >= 0),
  total smallint not null check (total > 0),
  attempts integer not null default 1 check (attempts > 0),
  updated_at timestamptz not null default now(),
  primary key (student_id, block_id),
  constraint lesson_exercise_results_score_within check (score <= total)
);

comment on table public.lesson_exercise_results is
  'Mejor puntuación de cada alumno en cada ejercicio de lección (pregunta o juego).';
create index lesson_exercise_results_block_idx on public.lesson_exercise_results (block_id);

alter table public.lesson_exercise_results enable row level security;
revoke all on table public.lesson_exercise_results from anon, authenticated;
grant select on table public.lesson_exercise_results to authenticated;

create policy lesson_exercise_results_select on public.lesson_exercise_results for select to authenticated
  using (
    (select public.has_role('admin'))
    or student_id in (select public.current_student_ids())
    or student_id in (select public.guarded_student_ids())
    or student_id in (select public.taught_student_ids())
  );

create function public.save_exercise_result(p_block_id uuid, p_score integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_student uuid;
  v_total integer;
begin
  select s into v_student from public.current_student_ids() as s limit 1;
  if v_student is null or not public.is_active() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  select case
           when b.kind = 'quiz' then 1
           when b.kind = 'game' and b.game_type <> 'flashcards' then jsonb_array_length(b.game_data -> 'items')
         end
    into v_total
    from public.lesson_blocks b
    join public.lessons l on l.id = b.lesson_id
   where b.id = p_block_id and l.status = 'published' and l.access_level <= public.content_tier();

  if v_total is null or v_total < 1 then
    raise exception 'not_available' using errcode = 'P0001';
  end if;
  if p_score is null or p_score < 0 or p_score > v_total then
    raise exception 'invalid' using errcode = 'P0001';
  end if;

  insert into public.lesson_exercise_results as r (student_id, block_id, score, total)
  values (v_student, p_block_id, p_score, v_total)
  on conflict (student_id, block_id) do update
    set score = least(greatest(r.score, excluded.score), excluded.total),
        total = excluded.total,
        attempts = r.attempts + 1,
        updated_at = now();
end;
$$;

revoke execute on function public.save_exercise_result(uuid, integer) from public, anon, service_role;
grant execute on function public.save_exercise_result(uuid, integer) to authenticated;
