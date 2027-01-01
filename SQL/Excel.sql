use lr2027Spring
go

-- Excel simulator tables, schemas, and procedures.
-- Safe to run more than once: existing tables and rows are kept.
-- Missing columns and the current testtype check are added when needed.
--
-- step     One instruction shown to the student.
-- test     One check on a step. Every test on a step must pass.
--            testcell   one cell ('A1'), a range ('A2:A7'), a column ('A:A'), every cell ('ALL'),
--                       or a sheet-qualified address ('Documentation!A1'). 'BOOK', '1', and 'SHEETS'
--                       are used by the file, sheet, and sheets tests.
--            testtype = 'number'    a typed number; testvalue is optional (exact value)
--            testtype = 'text'      typed text; testvalue is optional (exact value, ignores case)
--            testtype = 'formula'   a formula equivalent to testvalue, e.g. '=SUM(A2:A4)'
--                                   alternatives may be separated by |
--            testtype = 'bold'      the cells are bold; testvalue is not used
--            testtype = 'align'     testvalue is 'left', 'center', or 'right'
--            testtype = 'font'      testvalue is a font name, e.g. 'Aptos'
--            testtype = 'format'    testvalue is an Excel number format:
--                                     '0.00'      two decimals
--                                     '#,##0.00'  two decimals and comma separators
--                                     '$'         any dollar format
--                                     '%'         any percentage format
--            testtype = 'sum'       any formula that adds the numbers in the range in testvalue
--            testtype = 'empty'     the cell has no contents; testvalue is not used
--            testtype = 'absolute'  like formula, but the $ signs must match too
--            testtype = 'next'      an explanation step; passes when the student clicks Continue
--            testtype = 'file'      the workbook name; testvalue is the name, without .xlsx
--            testtype = 'sheet'     testcell is a 1-based sheet number; testvalue is that sheet's name
--            testtype = 'sheets'    testvalue is the sheet names in order, separated by |
--            testtype = 'size'      testvalue is a font size in points, e.g. '24'
--            testtype = 'width'     testvalue is a column width in characters, e.g. '32'
--            testtype = 'wrap'      the cells have Wrap Text; testvalue is not used
--            testtype = 'count'     the workbook has this many worksheets; testvalue is the count
--            testtype = 'notalign'  the cells are not aligned as testvalue, e.g. 'right'
-- done     A step a student has completed, with a copy of their sheet.
-- prefill  One cell filled in when a student opens an activity.
--            prefillcell    a cell address, e.g. 'B1', or a sheet-qualified address
--                           such as 'Equipment Expenses!A4'. A sheet-qualified cell
--                           is filled in when the student renames a sheet to that name.
--            prefillvalue   text, a number, or a formula
--            prefillformat  optional formatting, separated by commas:
--                           bold, italic, underline, strike, left, center, right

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
,testcell varchar(80) not null
,testtype varchar(20) not null
,testvalue nvarchar(400)
,constraint ck_test_testtype
	check (testtype in ('number','text','formula','bold','align','font','format','sum','empty','absolute','next','file','sheet','sheets','size','width','wrap','count','notalign'))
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

if object_id('dbo.prefill') is null
create table dbo.prefill
(prefillid int identity primary key
,prefill_act int not null
,prefillcell varchar(80) not null
,prefillvalue nvarchar(400) not null
,prefillformat varchar(100) null
,unique (prefill_act,prefillcell)
)
go

if col_length('dbo.prefill','prefillformat') is null
alter table dbo.prefill add prefillformat varchar(100) null
go

-- Keep the testtype check current on tables created by an earlier script.
declare @drop nvarchar(max)=''
select @drop=@drop+'alter table dbo.test drop constraint '+quotename(name)+';'
from sys.check_constraints
where parent_object_id=object_id('dbo.test')
and definition like '%testtype%'
if len(@drop) > 0 exec(@drop)
alter table dbo.test add constraint ck_test_testtype
check (testtype in ('number','text','formula','bold','align','font','format','sum','empty','absolute','next','file','sheet','sheets','size','width','wrap','count','notalign'))
go

if col_length('dbo.test','testcell') < 80
alter table dbo.test alter column testcell varchar(80) not null
go

if schema_id('step') is null exec('create schema step authorization dbo')
go
if schema_id('done') is null exec('create schema done authorization dbo')
go
if schema_id('prefill') is null exec('create schema prefill authorization dbo')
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

create or alter proc prefill.where_act
(@id uniqueidentifier
,@actid int
) as
select prefillcell,prefillvalue,prefillformat
from prefill
where prefill_act=@actid
order by prefillid
go
