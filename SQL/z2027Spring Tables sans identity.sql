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
(usrid int primary key 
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
(actid int primary key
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
(qid int primary key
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
(ansid int primary key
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
(correctid int primary key
,correct_ans int
)
go
drop table if exists video
go
create table video
(videoid int primary key
,video_act int
,videoname varchar(max)
)
go
drop table if exists grp
go
create table grp
(grpid int primary key 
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
(catid int primary key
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
--
-- Grade
-- Poll
-- Guess
--
drop table if exists grade
go
create table grade
(gradeid int identity primary key
,grade_usr int
,grade_act int
,earned int
)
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

