use lr2027Spring
go

-- Prefilled cells for the Excel simulator (Excel/simulator.cfm).
-- Requires the tables created by sim.sql and the test types added by sim4.sql.
-- Safe to run more than once.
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
select prefillcell,prefillvalue
from prefill
where prefill_act=@actid
order by prefillid
go

/* Example for a new activity. Copy it into that activity's .sql file, set @actid,
   and add its steps and tests the same way sim4.sql does.

declare @actid int=0 -- the new activity's actid

update act set actlink='Excel/simulator.cfm' where actid=@actid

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
*/