use lr2027Spring
go

-- Exercise for activity 100355 (Exercise 1-19a Practice: Review Assignments), Excel/simulator.cfm.
-- Requires the tables created by SQL/Excel.sql.
-- Replaces this activity's prefilled cells and steps and clears students' completed steps for it.
--
-- Test types added here:
--   testtype = 'file'    the workbook name; testvalue is the name, without .xlsx
--   testtype = 'sheet'   testcell is a 1-based sheet number; testvalue is that sheet's name
--   testtype = 'sheets'  testvalue is the sheet names in order, separated by |
--   testtype = 'size'    testvalue is a font size in points, e.g. '24'
--   testtype = 'width'   testvalue is a column width in characters, e.g. '32'
--   testtype = 'wrap'    the cells have Wrap Text; testvalue is not used
--   testtype = 'count'   the workbook has this many worksheets; testvalue is the count
--
-- A testcell may name its sheet, e.g. 'Documentation!A1' or 'Equipment Expenses!A1'.
-- A prefillcell may also name its sheet. Those cells are filled in when the student
-- renames a worksheet to that name.

if col_length('dbo.test','testcell') < 80
alter table dbo.test alter column testcell varchar(80) not null
go

if col_length('dbo.prefill','prefillcell') < 80
alter table dbo.prefill alter column prefillcell varchar(80) not null
go

alter table dbo.test drop constraint if exists ck_test_testtype
alter table dbo.test add constraint ck_test_testtype
check (testtype in ('number','text','formula','bold','align','font','format','sum','empty','absolute','next','file','sheet','sheets','size','width','wrap','count'))
go

declare @actid int=100355
declare @stepid int

delete from prefill where prefill_act=@actid

insert into prefill(prefill_act,prefillcell,prefillvalue) values
(@actid,'A1','MedIT')
,(@actid,'A3','Author')
,(@actid,'A4','Date')
,(@actid,'A5','Purpose')
,(@actid,'B3','your name')
,(@actid,'B4','current date')
,(@actid,'B5','To estimate the cost of renting computers, audio/video equipment, Internet access, and hiring technical support at the MedIT conference in Boston')
,(@actid,'Equipment Expenses!A4','Equipment Categories')
,(@actid,'Equipment Expenses!A5','Total Expenses')
,(@actid,'Equipment Expenses!A7','Vendor')
,(@actid,'Equipment Expenses!A8','Street Address')
,(@actid,'Equipment Expenses!A9','City')
,(@actid,'Equipment Expenses!A10','State')
,(@actid,'Equipment Expenses!A11','Postal Code')
,(@actid,'Equipment Expenses!A12','Phone')
,(@actid,'Equipment Expenses!B7','Conference Connections')
,(@actid,'Equipment Expenses!B8','480 Technology Lane')
,(@actid,'Equipment Expenses!B9','Boston')
,(@actid,'Equipment Expenses!B10','Massachusetts')
,(@actid,'Equipment Expenses!B11','02155')
,(@actid,'Equipment Expenses!B12','(617) 555-7814')
,(@actid,'Equipment Expenses!A14','Expense Category')
,(@actid,'Equipment Expenses!B14','Subcategory')
,(@actid,'Equipment Expenses!C14','Description')
,(@actid,'Equipment Expenses!D14','Units')
,(@actid,'Equipment Expenses!E14','Cost per Unit')
,(@actid,'Equipment Expenses!A15','E2')
,(@actid,'Equipment Expenses!B15','5010')
,(@actid,'Equipment Expenses!C15','computer workstation rental')
,(@actid,'Equipment Expenses!D15','25')
,(@actid,'Equipment Expenses!E15','$105.00')
,(@actid,'Equipment Expenses!A16','E2')
,(@actid,'Equipment Expenses!B16','5020')
,(@actid,'Equipment Expenses!C16','audio/video rental')
,(@actid,'Equipment Expenses!D16','10')
,(@actid,'Equipment Expenses!E16','$85.00')
,(@actid,'Equipment Expenses!A17','E2')
,(@actid,'Equipment Expenses!B17','5030')
,(@actid,'Equipment Expenses!C17','screen projector rentals')
,(@actid,'Equipment Expenses!D17','10')
,(@actid,'Equipment Expenses!E17','$75.00')
,(@actid,'Equipment Expenses!A18','E2')
,(@actid,'Equipment Expenses!B18','5040')
,(@actid,'Equipment Expenses!C18','high-speed Internet access')
,(@actid,'Equipment Expenses!D18','1')
,(@actid,'Equipment Expenses!E18','$450.00')
,(@actid,'Equipment Expenses!A19','E2')
,(@actid,'Equipment Expenses!B19','5050')
,(@actid,'Equipment Expenses!C19','onsite wiring')
,(@actid,'Equipment Expenses!D19','1')
,(@actid,'Equipment Expenses!E19','$500.00')
,(@actid,'Equipment Expenses!A20','E2')
,(@actid,'Equipment Expenses!B20','5060')
,(@actid,'Equipment Expenses!C20','web hosting')
,(@actid,'Equipment Expenses!D20','1')
,(@actid,'Equipment Expenses!E20','$700.00')

delete from done where done_step in (select stepid from step where step_act=@actid)
delete from test where test_step in (select stepid from step where step_act=@actid)
delete from step where step_act=@actid

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,1,'Rename this to: NP_EX1_Equipment.'
,'Click the file name at the top of the window, or open the File menu and choose Rename. Type NP_EX1_Equipment and click OK.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'BOOK','file','NP_EX1_Equipment')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,2,'Rename Sheet1 to: Documentation.'
,'Double-click the Sheet1 tab at the bottom of the window, type Documentation, and press Enter.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'1','sheet','Documentation')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,3,'Set the font size of cell A1 to 24 points.'
,'Click cell A1. Open the font size box on the Home tab and choose 24.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'Documentation!A1','size','24')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,4,'Set the width of column B to 32 characters, and then wrap the contents of cell B5 within the cell.'
,'Click the letter B at the top of the column. On the Home tab, open Format and choose Column Width. Type 32 and click OK. Then click cell B5 and click Wrap Text.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values
(@stepid,'Documentation!B:B','width','32')
,(@stepid,'Documentation!B5','wrap',null)

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,5,'In cell B4, enter =TODAY().'
,'On the Documentation sheet, click cell B4, type =TODAY(), and press Enter.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'Documentation!B4','formula','=TODAY()')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,6,'Add a new worksheet.'
,'Click the Documentation sheet tab, then click the plus button next to the sheet tabs.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'SHEETS','count','2')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,7,'Rename the worksheet using Equipment Expenses as the new name.'
,'Double-click the Sheet2 tab, type Equipment Expenses, and press Enter.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'SHEETS','sheets','Documentation|Equipment Expenses')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,8,'In cell A1, enter MedIT Conference Equipment Expenses.'
,'On the Equipment Expenses sheet, click cell A1, type MedIT Conference Equipment Expenses, and press Enter.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'Equipment Expenses!A1','text','MedIT Conference Equipment Expenses')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,9,'Calculate the total cost of each equipment item in column F.'
,'On the Equipment Expenses sheet, click cell F15, type =D15*E15, and press Enter. Do the same in F16 through F20, using the units and cost in each row.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values
(@stepid,'Equipment Expenses!F15','formula','=D15*E15')
,(@stepid,'Equipment Expenses!F16','formula','=D16*E16')
,(@stepid,'Equipment Expenses!F17','formula','=D17*E17')
,(@stepid,'Equipment Expenses!F18','formula','=D18*E18')
,(@stepid,'Equipment Expenses!F19','formula','=D19*E19')
,(@stepid,'Equipment Expenses!F20','formula','=D20*E20')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,10,'In F22, sum the values from F14:F21.'
,'On the Equipment Expenses sheet, click cell F22, type =SUM(F14:F21), and press Enter.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'Equipment Expenses!F22','sum','F14:F21')

insert into step(step_act,stepsort,stepname,stephint)
values(@actid,11,'In cell B4, use the COUNT function to count the number of numeric values in the range E15:E20.'
,'On the Equipment Expenses sheet, click cell B4, type =COUNT(E15:E20), and press Enter.')
select @stepid=scope_identity()
insert into test(test_step,testcell,testtype,testvalue) values(@stepid,'Equipment Expenses!B4','formula','=COUNT(E15:E20)')
go
