use lr2027Spring
go

-- Prefilled cells for the Excel simulator (Excel/simulator.cfm).
-- Requires the tables created by sim.sql and the test types added by sim4.sql.
-- Existing tables are kept.
--
-- prefill  One cell that is filled in when a student opens an activity.
--            prefillcell   a cell address, e.g. 'B1' (columns A to Z, rows 1 to 1000)
--            prefillvalue  text, a number, or a formula, e.g. 'Jan', '120', '=SUM(B2:M2)'

if object_id('dbo.prefill') is null
create table dbo.prefill
(prefillid int identity primary key
,prefill_act int not null
,prefillcell varchar(20) not null
,prefillvalue nvarchar(400) not null
,unique (prefill_act,prefillcell)
)
go

if schema_id('prefill') is null exec('create schema prefill authorization dbo')
go

create or alter proc prefill.where_act
(@id uniqueidentifier
,@actid int
) as
select *
from prefill
where prefill_act=@actid
order by prefillid
go

--   testtype = 'sum'  any formula that adds up the numbers in the range in testvalue, e.g. 'B2:B8'.
--                     =SUM(B2:B8), =SUM(B1:B9), and =B2+B3+...+B8 all pass.
--                     Extra blank or text cells are allowed. Other numbers are not.
--   testtype = 'empty' the cell has no contents; testvalue is not used.
--                     Replaces any earlier test of that cell's contents.
alter table dbo.test drop constraint if exists ck_test_testtype
alter table dbo.test add constraint ck_test_testtype
check (testtype in ('number','text','formula','bold','align','font','format','sum','empty','absolute','next','file','sheet','sheets','size','width','wrap','count'))
go

-- Exercise for activity 100352 (Copy/Paste).
-- Replaces this activity's prefilled cells and steps and clears students' completed steps for it.

declare @actid int=100352
declare @stepid int
delete from ans where ansid in(
	select ansid 
	from ans 
	join q on ans_q=qid
	where q_act=@actid
)
delete from q where q_act=@actid
--insert into q(q_act,qname) values(@actid,'How does copy/paste work in Excel?')
--declare @qid int=scope_identity()
--insert into ans(ans_q,ansname) values(@qid,'Think of formulas as relative to where they are.')
--insert into ans(ans_q,ansname) values(@qid,'A formula that uses B1:B8 will change to C1:C8 when 
--copied from column B to column C.')
--insert into ans(ans_q,ansname) values(@qid,'This one feature is essential to work with spreadsheets.')

--select * from q
delete from prefill where prefill_act=@actid

insert into prefill(prefill_act,prefillcell,prefillvalue) values
(@actid,'B1','Jan')
,(@actid,'C1','Feb')
,(@actid,'D1','Mar')
,(@actid,'E1','Apr')
,(@actid,'F1','May')
,(@actid,'G1','Jun')
,(@actid,'H1','Jul')
,(@actid,'I1','Aug')
,(@actid,'J1','Sep')
,(@actid,'K1','Oct')
,(@actid,'L1','Nov')
,(@actid,'M1','Dec')
,(@actid,'A2','item1'),(@actid,'B2','425'),(@actid,'C2','760'),(@actid,'D2','238')
,(@actid,'A3','item2'),(@actid,'B3','915'),(@actid,'C3','342'),(@actid,'D3','687')
,(@actid,'A4','item3'),(@actid,'B4','564'),(@actid,'C4','831'),(@actid,'D4','196')
,(@actid,'A5','item4'),(@actid,'B5','273'),(@actid,'C5','609'),(@actid,'D5','948')
,(@actid,'A6','item5'),(@actid,'B6','782'),(@actid,'C6','154'),(@actid,'D6','430')
,(@actid,'A7','item6'),(@actid,'B7','396'),(@actid,'C7','517'),(@actid,'D7','865')

delete from done where done_step in (select stepid from step where step_act=@actid)
delete from test where test_step in (select stepid from step where step_act=@actid)
delete from step where step_act=@actid

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,1,'Enter Total into cell A9.'
,'Click cell A9, type Total, and press Enter.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'A9','text','Total')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,2,'Enter a formula to add all the numbers up in column B.'
,'Click cell B9, type =SUM(B1:B8), and press Enter.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'B9','formula','=SUM(B1:B8)')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,3,'Copy the formula in B9 and paste it into C9 through M9.'
,'Click cell B9 and press Ctrl+C. Drag from C9 to M9 to select those cells, then press Ctrl+V.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values
(@stepid,'C9','formula','=SUM(C1:C8)')
,(@stepid,'D9','formula','=SUM(D1:D8)')
,(@stepid,'E9','formula','=SUM(E1:E8)')
,(@stepid,'F9','formula','=SUM(F1:F8)')
,(@stepid,'G9','formula','=SUM(G1:G8)')
,(@stepid,'H9','formula','=SUM(H1:H8)')
,(@stepid,'I9','formula','=SUM(I1:I8)')
,(@stepid,'J9','formula','=SUM(J1:J8)')
,(@stepid,'K9','formula','=SUM(K1:K8)')
,(@stepid,'L9','formula','=SUM(L1:L8)')
,(@stepid,'M9','formula','=SUM(M1:M8)')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,4,'In cell O2, enter the formula =SUM(A2:N2).'
,'Click cell O2, type =SUM(A2:N2), and press Enter.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'O2','formula','=SUM(A2:N2)')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,5,'Copy the formula in O2 and paste it down to O9.'
,'Click cell O2 and press Ctrl+C. Drag from O3 to O9 to select those cells, then press Ctrl+V.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values
(@stepid,'O3','formula','=SUM(A3:N3)')
,(@stepid,'O4','formula','=SUM(A4:N4)')
,(@stepid,'O5','formula','=SUM(A5:N5)')
,(@stepid,'O6','formula','=SUM(A6:N6)')
,(@stepid,'O7','formula','=SUM(A7:N7)')
,(@stepid,'O8','formula','=SUM(A8:N8)')
,(@stepid,'O9','formula','=SUM(A9:N9)')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,6,'Make the total row bold and format the numbers to include commas with 0 decimals.'
,'Select A9:M9 and click Bold (B). Then click Comma Style (,) and click Decrease Decimal twice.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values
(@stepid,'A9:M9','bold',null)
,(@stepid,'B9:M9','format','#,##0')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,7,'Use Format Painter to grab the format in cell B9 and paste that format into column O.'
,'Click cell B9, click Format Painter on the Home tab, then click the letter O at the top of the column.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values
(@stepid,'O2:O9','bold',null)
,(@stepid,'O2:O9','format','#,##0')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,8,'Finally, delete the 0 that''s in cell O8.'
,'Click cell O8 and press the Delete key.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype) values(@stepid,'O8','empty')
go
