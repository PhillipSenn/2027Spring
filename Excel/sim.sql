use lr2027Spring
go

-- Instructions and checks for the Excel simulator (Excel/sim2.cfm).
-- Existing tables are kept. The sample exercise at the end is replaced on every run.
--
-- step  One instruction shown to the student.
-- test  One check on a step. Every test on a step must pass.
--         testtype = 'number'   a typed number; testvalue is optional (exact value)
--         testtype = 'text'     typed text; testvalue is optional (exact value, ignores case)
--         testtype = 'formula'  a formula equivalent to testvalue, e.g. '=SUM(A2:A4)'
-- done  A step a student has completed, with a copy of their sheet.

if object_id('dbo.step') is null
create table dbo.step
(stepid int identity primary key
,step_act int not null
,stepname nvarchar(max) not null
,stephint nvarchar(max)
,stepsort int
)
go

if object_id('dbo.test') is null
create table dbo.test
(testid int identity primary key
,test_step int not null
,testcell varchar(20) not null
,testtype varchar(20) not null check (testtype in ('number','text','formula'))
,testvalue nvarchar(400)
)
go

if object_id('dbo.done') is null
create table dbo.done
(doneid int identity primary key
,done_grade int not null
,done_step int not null
,donesheet nvarchar(max)
,donedate datetime2(0) default getdate()
,unique (done_grade,done_step)
)
go

if schema_id('step') is null exec('create schema step authorization dbo')
go
if schema_id('done') is null exec('create schema done authorization dbo')
go

-- One row per test. donesheet is filled only on the most recently completed step.
create or alter proc step.where_act
(@id uniqueidentifier
,@actid int
) as
declare @usrid int=(select usrid from usr where id=@id)
declare @gradeid int=(select top 1 gradeid from grade where grade_usr=@usrid and grade_act=@actid)
declare @lastdone int=(select max(doneid) from done where done_grade=@gradeid)
select stepid,stepname,stephint
	,testid,testcell,testtype,testvalue
	,isdone=case when doneid is null then 0 else 1 end
	,donesheet=case when doneid=@lastdone then donesheet end
from step
left join test on test_step=stepid
left join done on done_step=stepid and done_grade=@gradeid
where step_act=@actid
order by stepsort,stepid,testid
go

create or alter proc done.merge_step
(@id uniqueidentifier
,@stepid int
,@donesheet nvarchar(max)
) as
set nocount on
declare @usrid int=(select usrid from usr where id=@id)
declare @actid int=(select step_act from step where stepid=@stepid)
if @usrid is null or @actid is null begin
	select 0 as earned
	return
end
declare @gradeid int
begin tran
select @gradeid=gradeid from grade with (updlock,holdlock) where grade_usr=@usrid and grade_act=@actid
if @gradeid is null begin
	insert into grade(grade_usr,grade_act) values(@usrid,@actid)
	select @gradeid=scope_identity()
end
if not exists(select 1 from done where done_grade=@gradeid and done_step=@stepid)
	insert into done(done_grade,done_step,donesheet) values(@gradeid,@stepid,@donesheet)
declare @possible int=(select count(*) from step where step_act=@actid)
declare @finished int=(
	select count(*)
	from done
	join step on done_step=stepid
	where done_grade=@gradeid
	and step_act=@actid
)
declare @earned int = 100.0 * @finished / @possible
update grade set
 earned=@earned
where gradeid=@gradeid
commit
select @earned as earned
go

-- Sample exercise for activity 100349 (Excel Simulator 1)
-- Replaces this activity's steps and clears students' completed steps for it.
declare @actid int=100349
declare @stepid int

delete from done where done_step in (select stepid from step where step_act=@actid)
delete from test where test_step in (select stepid from step where step_act=@actid)
delete from step where step_act=@actid

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,1,'Type Sales in cell A1.','Click cell A1, type Sales, and press Enter.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'A1','text','Sales')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,2,'Enter a number in cell A2.','Click cell A2, type a number such as 10, and press Enter.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype) values(@stepid,'A2','number')

insert into step(step_act,stepsort,stepname)
values(@actid,3,'Enter a number in cell A3.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype) values(@stepid,'A3','number')

insert into step(step_act,stepsort,stepname)
values(@actid,4,'Enter a number in cell A4.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype) values(@stepid,'A4','number')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,5,'In cell A5, enter a SUM formula that adds A2 through A4.','Type =SUM( and then drag from A2 to A4, or type =SUM(A2:A4). Press Enter.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'A5','formula','=SUM(A2:A4)')
go
