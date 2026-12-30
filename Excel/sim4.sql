use lr2027Spring
go

-- Exercise for activity 100351 (Formatting the data), Excel/sim4.cfm.
-- Requires the tables created by sim.sql.
-- Replaces this activity's steps and clears students' completed steps for it.
-- The sheet starts with the sheet the student saved in activity 100350, where A7 is =SUM(A1:A6).
--
-- testcell can be one cell ('A1'), a range ('A2:A7'), a whole column ('A:A'), or every cell ('ALL').
-- Formatting test types added here:
--   testtype = 'bold'    the cells are bold; testvalue is not used
--   testtype = 'align'   testvalue is 'left', 'center', or 'right'
--   testtype = 'font'    testvalue is a font name, e.g. 'Aptos'
--   testtype = 'format'  testvalue is an Excel number format:
--                          '0.00'      two decimals, with or without comma separators
--                          '#,##0.00'  two decimals and comma separators

-- Allow the formatting test types. The original constraint has a generated name.
declare @drop nvarchar(max)=''
select @drop=@drop+'alter table dbo.test drop constraint '+quotename(name)+';'
from sys.check_constraints
where parent_object_id=object_id('dbo.test')
and definition like '%testtype%'
exec(@drop)
alter table dbo.test add constraint ck_test_testtype
check (testtype in ('number','text','formula','bold','align','font','format'))
go

declare @actid int=100351
declare @stepid int

delete from done where done_step in (select stepid from step where step_act=@actid)
delete from test where test_step in (select stepid from step where step_act=@actid)
delete from step where step_act=@actid

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,1,'Change cell A1 to bold, right-aligned.'
,'Click cell A1. On the Home tab, click Bold (B) in the Font group and Align Right in the Alignment group.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values
(@stepid,'A1','bold',null)
,(@stepid,'A1','align','right')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,2,'Change cell A7 to be bold.'
,'Click cell A7 and click Bold (B), or press Ctrl+B.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype) values(@stepid,'A7','bold')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,3,'Change the font for all cells to be Aptos.'
,'Click the triangle in the top left corner of the sheet, or press Ctrl+A, to select all cells. Then open the font box on the Home tab and choose Aptos.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'ALL','font','Aptos')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,4,'Change cell A2 to have the value of 3.14. Notice how others don''t line up any longer.'
,'Click cell A2, type 3.14, and press Enter.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'A2','number','3.14')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,5,'Change the Number format for column A to include two decimals.'
,'Click the letter A at the top of the column to select the whole column. Then open the Number Format box (it says General) on the Home tab and choose Number.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'A:A','format','0.00')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,6,'Change the value of A3 to 1000000.'
,'Click cell A3, type 1000000, and press Enter.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'A3','number','1000000')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,7,'Now we need comma separators in addition to 2 decimals.'
,'Select column A and click Comma Style (,) in the Number group on the Home tab.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'A:A','format','#,##0.00')
go
