use lr2027Spring
go
create or alter proc usr.where_usr
(@usrid int
) as
select * from usr
where usrid=@usrid
go
create or alter proc usr.where_id
(@id uniqueidentifier
) as
declare @usrid int=(select usrid from usr where id=@id)
exec usr.where_usr @usrid
go
create or alter proc usr.where_password
(@password varchar(20)
) as
declare @usrid int=(select usrid from usr where password=@password)
exec usr.where_usr @usrid
go
create or alter proc act.where_act
(@actid int
) as
select actid,actname,actlink
	,grpname
	,catname
from act
left join grp on act_grp=grpid
left join cat on act_cat=catid
where actid=@actid
go
create or alter proc grade.where_act
(@id uniqueidentifier
,@actid int
) as
declare @usrid int=(select usrid from usr where id=@id)
select earned
from grade
where grade_usr=@usrid
and grade_act=@actid
go
create or alter proc act.where_usr
(@id uniqueidentifier
) as
declare @usrid int=(select usrid from usr where id=@id)
select actid,actname,actlink,actsort,isVisible
	,weekNo
	,grpname
	,catname
	,earned
from act
left join grade on grade_usr=@usrid and grade_act=actid
left join grp on act_grp=grpid
left join cat on act_cat=catid
order by weekNo,grpsort,catsort,actsort,actid
go
create or alter proc q.where_act
(@actid int
) as
select qid,qname
from q 
where q_act=@actid
go
create or alter proc ans.where_q
(@qid int
) as
select ansid,ansname
from ans
where ans_q=@qid
go
create or alter proc grade.merge_act
(@id uniqueidentifier
,@actid int
,@earned int
) as
declare @usrid int=(select usrid from usr where id=@id)
declare @gradeid int=(select gradeid from grade where grade_usr=@usrid and grade_act=@actid)
if @gradeid is null begin
	insert into grade(grade_usr,grade_act) values(@usrid,@actid)
	select @gradeid=scope_identity()
end
update grade set
 earned = case when @earned > 100 then 100 else @earned end
where gradeid = @gradeid
select earned from grade where gradeid=@gradeid
go
create or alter proc poll.merge_q_all -- All questions must be answered
(@id uniqueidentifier
,@qid int
) as
declare @usrid int=(select usrid from usr where id=@id)
declare @actid int=(select q_act from q where qid=@qid)
declare @gradeid int=(select gradeid from grade where grade_usr=@usrid and grade_act=@actid)
if @gradeid is null begin
	insert into grade(grade_usr,grade_act) values(@usrid,@actid)
	select @gradeid=scope_identity()
end
declare @pollid int=(select pollid from poll where poll_grade=@gradeid and poll_q=@qid)
if @pollid is null begin
	insert into poll(poll_grade,poll_q) values(@gradeid,@qid)
	select @pollid=scope_identity()
end
declare @possible int=(select count(*) from q where q_act=@actid)
declare @polled int=(
	select count(*) 
	from poll 
	join q on poll_q=qid 
	where poll_grade=@gradeid
)
declare @earned int = 100.0 * @polled/ @possible
update grade set
 earned=@earned
where gradeid=@gradeid
select @earned as earned
go

create or alter proc guess.merge_ansids
(@id uniqueidentifier
,@ansids varchar(max)
) as
declare @usrid int=(select usrid from usr where id=@id)
declare @picked table (ansid int primary key)
insert into @picked(ansid)
select distinct try_convert(int,trim(value))
from string_split(@ansids,',')
where try_convert(int,trim(value)) is not null
declare @qid int=(
	select top 1 ans_q
	from ans
	join @picked p on ans.ansid=p.ansid
)
delete from @picked
where ansid not in (select ansid from ans where ans_q=@qid)
if @qid is null or not exists(select 1 from @picked) return
declare @actid int=(select q_act from q where qid=@qid)
declare @gradeid int=(select gradeid from grade where grade_usr=@usrid and grade_act=@actid)
if @gradeid is null begin
	insert into grade(grade_usr,grade_act) values(@usrid,@actid)
	select @gradeid=scope_identity()
end
delete from guess
where guess_grade=@gradeid
and guess_ans in (select ansid from ans where ans_q=@qid)
insert into guess(guess_grade,guess_ans,guessdate)
select @gradeid,ansid,getdate()
from @picked
go

create or alter proc guess.merge_ans
(@id uniqueidentifier
,@ansid int
) as
declare @usrid int=(select usrid from usr where id=@id)
declare @qid int=(select ans_q from ans where ansid=@ansid)
declare @actid int=(select q_act from q where qid=@qid)
declare @gradeid int=(select gradeid from grade where grade_usr=@usrid and grade_act=@actid)
if @gradeid is null begin
	insert into grade(grade_usr,grade_act) values(@usrid,@actid)
	select @gradeid=scope_identity()
end
declare @guessid int=(
	select guessid 
	from guess 
	join grade on guess_grade=gradeid and grade_usr=@usrid
	where guess_ans=@ansid
)
if @guessid is null begin
	insert into guess(guess_grade,guess_ans) values(@gradeid,@ansid)
	select @guessid = scope_identity()
end
update guess set
 guessdate=getdate()
where guessid=@guessid
declare @possible int=(
	select count(*)
	from ans
	join q on ans_q=qid
	where q_act=@actid
	and ansname like '%[_]%' -- Enclosing it in square brackets ([_]) tells SQL Server to match a literal underscore.
)
declare @answered int=(
	select count(*)
	from guess
	join grade on guess_grade=gradeid and grade_usr=@usrid
	join ans on guess_ans=ansid
	join q on ans_q=qid
	where q_act=@actid
)
update grade set
 earned=100.0 * @answered/@possible
where gradeid=@gradeid
select earned 
from grade
where gradeid=@gradeid
go
create or alter proc grade.reset_act
(@id uniqueidentifier
,@actid int
) as
declare @usrid int=(select usrid from usr where id=@id)
declare @gradeid int=(select gradeid from grade where grade_usr=@usrid and grade_act=@actid)
delete from guess where guess_grade=@gradeid
delete from poll  where poll_grade =@gradeid
delete from grade where gradeid    =@gradeid
go
/*
select * from usr
select * from ans order by ansid desc
select * from guess
order by guessid desc

select * from act
select * from q
select * from ans
select * from guess
*/

select * from usr
select * from poll order by pollid desc
