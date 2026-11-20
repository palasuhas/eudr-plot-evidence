-- PURPOSE
-- Exercise the shipment lifecycle as two accounts and the expiry job in a disposable database.
-- SUMMARY
-- Run after migrations, as a test administrator. Everything rolls back.
begin;
insert into auth."user" (id,name,email,"emailVerified") values
 ('intake-check-a','A','a@intake.invalid',false),('intake-check-b','B','b@intake.invalid',false);
insert into app.intake_batches(id,user_id,client_key) values
 ('00000000-0000-4000-8000-000000000001','intake-check-a',gen_random_uuid());
set local role app_user;
select set_config('app.user_id','intake-check-a',true);
insert into app.intake_sources(batch_id,id,client_key,name,input_kind,digest,content)
values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002',
 'sample','note','paste','fixture','bytes');
savepoint before_extraction;
insert into app.intake_records(batch_id,source_id,kind,payload)
 select batch_id,id,'fragment','{}' from app.intake_sources;
rollback to before_extraction;
do $$ begin
 if exists(select from app.intake_records) or
    (select count(*) from app.intake_sources where state='pending' and content is not null) <> 1
 then raise exception 'interruption lost the pending receipt'; end if;
end $$;
insert into app.intake_records(batch_id,source_id,kind,payload)
 select batch_id,id,'fragment','{}' from app.intake_sources;
update app.intake_sources set content=null,state='ready';
select set_config('app.user_id','intake-check-b',true);
do $$ begin
 if exists(select from app.intake_sources) or exists(select from app.intake_records)
 or exists(select from app.intake_batches) then raise exception 'foreign source visible'; end if;
 update app.intake_records set payload='{}';
 if found then raise exception 'foreign citation writable'; end if;
 begin
   insert into app.intake_records(batch_id,kind,payload)
   values ('00000000-0000-4000-8000-000000000001','conversation','{}');
   raise exception 'foreign insertion succeeded';
 exception when insufficient_privilege then null;
 end;
end $$;
reset role;
update app.intake_batches set expires_at=statement_timestamp() - interval '1 second'
 where user_id='intake-check-a';
insert into app.intake_batches(user_id,client_key) values ('intake-check-b',gen_random_uuid());
set local role app_user;
select set_config('app.user_id','intake-check-a',true);
do $$ begin
 if exists(select from app.intake_sources) or exists(select from app.intake_records)
 or exists(select from app.intake_batches) then raise exception 'expired content visible'; end if;
end $$;
set local role account_eraser;
delete from app.intake_batches where expires_at <= statement_timestamp();
delete from app.intake_batches where expires_at <= statement_timestamp();
reset role;
do $$ begin
 if exists(select from app.intake_records where batch_id='00000000-0000-4000-8000-000000000001')
 or exists(select from app.intake_sources where batch_id='00000000-0000-4000-8000-000000000001')
 or exists(select from app.intake_batches where user_id='intake-check-a')
 or not exists(select from app.intake_batches where user_id='intake-check-b')
 then raise exception 'expiry cleanup failed'; end if;
end $$;
insert into app.intake_sources(batch_id,client_key,name,input_kind,digest,content)
 select id,'sample','note','paste','fixture','bytes' from app.intake_batches where user_id='intake-check-b';
insert into app.intake_records(batch_id,source_id,kind,payload)
 select batch_id,id,'fragment','{}' from app.intake_sources where client_key='sample'
 and batch_id in (select id from app.intake_batches where user_id='intake-check-b');
create temporary table intake_check_deleted as select id from app.intake_batches where user_id='intake-check-b';
delete from auth."user" where id='intake-check-b';
do $$ begin
 if exists(select from app.intake_sources where batch_id in (select id from intake_check_deleted))
 or exists(select from app.intake_records where batch_id in (select id from intake_check_deleted))
 or exists(select from app.intake_batches where id in (select id from intake_check_deleted))
 then raise exception 'account cascade failed'; end if;
end $$;
rollback;
