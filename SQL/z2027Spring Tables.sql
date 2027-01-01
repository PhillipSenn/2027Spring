use lr2027Spring

-- Textbook is made up of chapters.
--    Chapters are made up of modules.
--       Modules are made up of:
--          Introduction
--          The content itself
--             Review. Session Quick Check (Word, Excel, PowerPoint, MS-Access, )
--          Summary
--          Review Questions
--          Discussion Questions
--          Critical Thinking Activities
--          Key Terms

/*
declare @usrid int=(select usrid from usr where id=@id)
*/
go
drop table if exists usr
go
create table usr
(usrid int identity(100,1) primary key 
,id uniqueidentifier default newid()
,usrname nvarchar(max)
,firstname nvarchar(max)
,email varchar(255)
,fontfamily varchar(255)
,fontSize int
,[password] varchar(20)
)
go
insert into usr(usrname,email,id,[password]) values('Senn, Professor','sennp@lr.edu','04DE2818-108C-4C21-B9AE-039B6D87708F','xpzc')
insert into usr(usrname,email) values('Anderson, Mackenna Grace','Mackenna.Anderson@my.lr.edu')
insert into usr(usrname,email) values('Anderson, Steven Nickalai','Steven.Anderson@my.lr.edu')
insert into usr(usrname,email) values('Baker, Brookelyn Alycen','Brookelyn.Baker@my.lr.edu')
insert into usr(usrname,email) values('Beaver, Joshua Cole','Joshua.Beaver@my.lr.edu')
insert into usr(usrname,email) values('Bolick, Colin Laine','Colin.Bolick@my.lr.edu')
insert into usr(usrname,email) values('Booth, Justin Tyler','Justin.Booth@my.lr.edu')
insert into usr(usrname,email) values('Boris, Sylas Myles','Sylas.Boris@my.lr.edu')
insert into usr(usrname,email) values('Bryant, Gabrielle Rose','Gabby.Bryant@my.lr.edu')
insert into usr(usrname,email) values('Collins, Alexia Nevaeh','Alexia.Collins@my.lr.edu')
insert into usr(usrname,email) values('Collins, Jordan Dewayne','Jordan.Collins@my.lr.edu')
insert into usr(usrname,email) values('Cook, Hope Mackenzie','Hope.Cook@my.lr.edu')
insert into usr(usrname,email) values('Crisp, Lanie Juanita','Lanie.Crisp@my.lr.edu')
insert into usr(usrname,email) values('Ford, Sarah J','Sarah.Ford@my.lr.edu')
insert into usr(usrname,email) values('Frazier, Alyssa Nala','Alyssa.Frazier@my.lr.edu')
insert into usr(usrname,email) values('Gonzalez, Brianna Gabriella','Brianna.Gonzalez@my.lr.edu')
insert into usr(usrname,email) values('Kirby, Avery Ellen','Avery.Kirby@my.lr.edu')
insert into usr(usrname,email) values('Lane, Sophia Katherine','Sophia.Lane@my.lr.edu')
insert into usr(usrname,email) values('Leary, Emma Ann','Emma.Leary@my.lr.edu')
insert into usr(usrname,email) values('Little, Montrell Tremaine','Montrell.Little@my.lr.edu')
insert into usr(usrname,email) values('Lukomski, Ethan Gage','Ethan.Lukomski@my.lr.edu')
insert into usr(usrname,email) values('Quiroga, Mariana','Mariana.Quiroga@my.lr.edu')
insert into usr(usrname,email) values('Sykes, Abigail Rose','Abigail.Sykes2@my.lr.edu')
insert into usr(usrname,email) values('Triplett, Sara Jade','Sara.Triplett@my.lr.edu')
insert into usr(usrname,email) values('White, Jaheem Rashad','Jaheem.White@my.lr.edu')
go
drop table if exists act
go
create table act
(actid int identity(100000,1) primary key
,act_grp int
,act_cat int
,actname nvarchar(max)
,actdesc nvarchar(max)
,actlink varchar(255)
,weekNo int
,actsort int
,isVisible int default 1
)
go
set identity_insert act on
insert into act(actid,actname,actlink,actsort) values(367,'Spice Jungle','Spice/Jungle.cfm',10000)
set identity_insert act off
go
drop table if exists q
go
create table q
(qid int identity(10000,1) primary key
,q_act int
,qname nvarchar(max)
,qsort int
)
go
set identity_insert q on
insert into q(qid,q_act,qname)
select qid,q_act,qname
from LR2026Fall2..q
where q_act=367
set identity_insert q off
go
drop table if exists ans
go
create table ans
(ansid int identity(1000,1) primary key
,ans_q int
,ansname nvarchar(max)
) 
go
insert into ans(ans_q,ansname)
select ans_q,ansname
from LR2026Fall2..ans
join LR2026Fall2..q on ans_q=qid
where q_act=367
go
drop table if exists correct
go
create table correct
(correctid int identity primary key
,correct_ans int
)
go
drop table if exists video
go
create table video
(videoid int identity primary key
,video_act int
,videoname varchar(max)
)
go
drop table if exists grade
go
create table grade
(gradeid int identity(1000000,1) primary key
,grade_usr int
,grade_act int
,earned int
)
go
drop table if exists grp
go
create table grp
(grpid int identity primary key 
,grpname nvarchar(max)
,grpsort int
)
go
set identity_insert grp on
insert into grp(grpid,grpname)
select grpid,grpname
from lr2026fall2..grp
set identity_insert grp off
go
drop table if exists cat
go
create table cat
(catid int identity primary key
,cat_grp int
,catname nvarchar(max)
,catsort int
)
go
set identity_insert cat on
insert into cat(catid,cat_grp,catname)
select catid,cat_grp,catname
from LR2026Fall2..cat
order by catid
set identity_insert cat off
select * from cat
go
drop table if exists poll
go
create table poll
(pollid int identity primary key
,poll_grade int
,poll_q int
,polldate datetime2(0) default getdate()
)
go
drop table if exists guess
go
create table guess
(guessid int identity primary key
,guess_grade int
,guess_ans int
,guessdate datetime2(0)
)

--create schema usr authorization dbo
--create schema act authorization dbo
--create schema q authorization dbo
--create schema ans authorization dbo
--create schema cat authorization dbo
--create schema grp authorization dbo
--create schema grade authorization dbo
--create schema poll authorization dbo
--create schema guess authorization dbo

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
select ansid,ansname,ansdesc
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
exec guess.merge_ans '04DE2818-108C-4C21-B9AE-039B6D87708F',2462

select * from usr
select * from ans order by ansid desc
select * from guess
order by guessid desc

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
select * from act
select * from q
select * from ans
select * from guess
*/

select * from usr
select * from poll order by pollid desc
