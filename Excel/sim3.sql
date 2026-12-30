use lr2027Spring
go

-- Exercise for activity 100350 (Inserting 1 Row Above), Excel/sim3.cfm.
-- Requires the tables created by sim.sql.
-- Replaces this activity's steps and clears students' completed steps for it.
-- The sheet starts with the student's A1:A5 from activity 100349, where A5 is =SUM(A2:A4).

declare @actid int=100350
declare @stepid int

delete from done where done_step in (select stepid from step where step_act=@actid)
delete from test where test_step in (select stepid from step where step_act=@actid)
delete from step where step_act=@actid

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,1,'Right click on row 5 and choose Insert 1 Row Above.'
,'Right click the number 5 on the left edge of the sheet.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'A6','formula','=SUM(A2:A4)')

insert into step(step_act,stepsort,stepname)
values(@actid,2,'Now enter a number into the new row 5.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype) values(@stepid,'A5','number')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,3,'Notice how that number is not included in the total? This is why I always include 1 row above the starting position and a blank row below, so that any newly inserted row is included in the formula. Insert a blank row 6.'
,'Right click the number 6 on the left edge of the sheet and choose Insert 1 Row Above.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'A7','formula','=SUM(A2:A4)')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,4,'Change the formula in A7 to =SUM(A1:A6). Now whenever you need to insert a new row, it will be included in the formula because you''ve bracketed it with the header and a blank row as a footer.'
,'Click cell A7, type =SUM(A1:A6), and press Enter.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'A7','formula','=SUM(A1:A6)')
go
