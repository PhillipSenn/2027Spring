use lr2027Spring
go

-- Exercise for activity 100353 (Relative vs. Absolute formulas), Excel/simulator.cfm.
-- Requires the tables created by sim.sql and simulator.sql.
-- Replaces this activity's prefilled cells and steps and clears students' completed steps for it.
--
-- prefillformat  Optional formatting for a prefilled cell, separated by commas:
--                bold, italic, underline, strike, left, center, right. Example: 'bold,right'
--
-- Test types added or extended here:
--   testtype = 'format'    '$' accepts any dollar format (Currency or Accounting).
--                          '$#,##0.00' also requires that many decimal places.
--                          '%' accepts any percentage format.
--   testtype = 'formula'    also accepts alternatives separated by |.
--   testtype = 'absolute'  like 'formula', but the $ signs must match too.
--                          Separate accepted alternatives with |, e.g. '=B2+B2*$E$1|=B2*(1+$E$1)'
--   testtype = 'next'      an explanation step. It passes when the student clicks Continue.
--                          Use '' for testcell.

if col_length('dbo.prefill','prefillformat') is null
alter table dbo.prefill add prefillformat varchar(100) null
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

alter table dbo.test drop constraint if exists ck_test_testtype
alter table dbo.test add constraint ck_test_testtype
check (testtype in ('number','text','formula','bold','align','font','format','sum','empty','absolute','next','file','sheet','sheets','size','width','wrap','count'))
go

declare @actid int=100353
declare @stepid int
--delete from ans where ansid in(
--	select ansid 
--	from ans 
--	join q on ans_q=qid
--	where q_act=@actid
--)
--delete from q where q_act=@actid
--insert into q(q_act,qname) values(@actid,'What if you don''t want to use relative?')
--declare @qid int=scope_identity()
--insert into ans(ans_q,ansname) values(@qid,'Most of the time you''ll want to use relative addressing,
--but every once in a while you''ll want a formula that uses the same cell reference when copied to another cell.')
--insert into ans(ans_q,ansname) values(@qid,'Marking items up is one example, where you have a single cell
--that determines how much to mark up every item over its cost.')
--insert into ans(ans_q,ansname) values(@qid,'Watch closely how <em>if you use relative addressing</em>,
--the markup becomes 0% when copy/pasted. Yikes.')

delete from prefill where prefill_act=@actid

insert into prefill(prefill_act,prefillcell,prefillvalue,prefillformat) values
(@actid,'B1','Cost','bold,right')
,(@actid,'C1','Price','bold,right')
,(@actid,'D1','Markup:',null)
,(@actid,'E1','.1',null)
,(@actid,'A2','item1',null),(@actid,'B2','4827',null)
,(@actid,'A3','item2',null),(@actid,'B3','1964',null)
,(@actid,'A4','item3',null),(@actid,'B4','7352',null)
,(@actid,'A5','item4',null),(@actid,'B5','2618',null)
,(@actid,'A6','item5',null),(@actid,'B6','9145',null)
,(@actid,'A7','item6',null),(@actid,'B7','5473',null)

delete from done where done_step in (select stepid from step where step_act=@actid)
delete from test where test_step in (select stepid from step where step_act=@actid)
delete from step where step_act=@actid

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,1,'Format column B to a dollar format.'
,'Click the letter B at the top of the column. Then open the Number Format box on the Home tab and choose Currency.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'B:B','format','$')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,2,'Format cell E1 as a percentage.'
,'Click cell E1 and click Percent Style (%) in the Number group on the Home tab.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'E1','format','%')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,3,'In cell C2, add the formula =B2+B2*E1 to add the 10% markup to the cost.'
,'Click cell C2, type =B2+B2*E1, and press Enter.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'C2','formula','=B2+B2*E1|=B2*(1+E1)')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,4,'Copy the formula in C2 and paste it down to cells C3:C7.'
,'Click cell C2 and press Ctrl+C. Drag from C3 to C7 to select those cells, then press Ctrl+V.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values
(@stepid,'C3','formula','=B3+B3*E2|=B3*(1+E2)')
,(@stepid,'C4','formula','=B4+B4*E3|=B4*(1+E3)')
,(@stepid,'C5','formula','=B5+B5*E4|=B5*(1+E4)')
,(@stepid,'C6','formula','=B6+B6*E5|=B6*(1+E5)')
,(@stepid,'C7','formula','=B7+B7*E6|=B7*(1+E6)')

insert into step(step_act,stepsort,stepname)
values(@actid,5,'Why did it not work? It''s because the formulas are relative to where it was copied from. So you can see that in cell C3, it is using E2 instead of E1.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype) values(@stepid,'','next')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,6,'Instead, we need to use an absolute address. Change the formula in C2 to =B2+B2*$E$1.'
,'Click cell C2, type =B2+B2*$E$1, and press Enter. You can also press F4 right after typing E1 to add the $ signs.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'C2','absolute','=B2+B2*$E$1|=B2+B2*E$1|=B2*(1+$E$1)|=B2*(1+E$1)')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,7,'Copy the formula in C2 and paste it down to cells C3:C7 again. Now it works.'
,'Click cell C2 and press Ctrl+C. Drag from C3 to C7 to select those cells, then press Ctrl+V.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values
(@stepid,'C3','absolute','=B3+B3*$E$1|=B3+B3*E$1|=B3*(1+$E$1)|=B3*(1+E$1)')
,(@stepid,'C4','absolute','=B4+B4*$E$1|=B4+B4*E$1|=B4*(1+$E$1)|=B4*(1+E$1)')
,(@stepid,'C5','absolute','=B5+B5*$E$1|=B5+B5*E$1|=B5*(1+$E$1)|=B5*(1+E$1)')
,(@stepid,'C6','absolute','=B6+B6*$E$1|=B6+B6*E$1|=B6*(1+$E$1)|=B6*(1+E$1)')
,(@stepid,'C7','absolute','=B7+B7*$E$1|=B7+B7*E$1|=B7*(1+$E$1)|=B7*(1+E$1)')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,8,'Change the markup from 10% to 11% and see how it affects every price.'
,'Click cell E1, type 11, and press Enter.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'E1','number','.11')
go
