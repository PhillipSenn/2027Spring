use SpiceJungle
drop table if exists spice
go
create table spice
(spiceid int identity primary key 
,spicename nvarchar(max)
)
go
insert into spice(spicename)
select qname
from LR2027Spring..q
where q_act=367
go
drop table if exists country
go
create table country
(countryid int identity primary key
,countryname nvarchar(max)
)
go
insert into country(countryname)
select ansname
from LR2027Spring..ans
join LR2027Spring..q on ans_q=qid
where q_act=367
group by ansname
order by ansname
go
drop table if exists site
go
create table site
(siteid int identity primary key
,site_spice int
,site_country int
,sitename varchar(255)
)
go
insert into site(site_spice,site_country,sitename)
select (
	select spiceid
	from spice
	where spicename=qname
	),
	(
	select countryid 
	from country 
	where countryname=ansname
	),
	ansdesc
from LR2027Spring..ans
join LR2027Spring..q on ans_q=qid
where q_act=367
order by qname,ansname
go
drop table if exists poll
go
create table poll
(pollid int identity primary key
,poll_grade int
,poll_spice int
)
go
--create schema poll authorization dbo
create or alter proc poll.merge_spice
(@id uniqueidentifier
,@actid int
,@spiceid int
) as
declare @usrid int=(select usrid from lr2027Spring..usr where id=@id)
declare @gradeid int=(
	select gradeid 
	from lr2027Spring..grade 
	where grade_usr=@usrid and grade_act=@actid)
if @gradeid is null begin
	insert into lr2027Spring..grade(grade_usr,grade_act) values(@usrid,@actid)
	select @gradeid=scope_identity()
end
declare @pollid int=(select pollid from poll where poll_grade=@gradeid and poll_spice=@spiceid)
if @pollid is null begin
	insert into poll(poll_grade,poll_spice) values(@gradeid,@spiceid)
	select @pollid=scope_identity()
end
declare @possible int=(select count(*) from spice)
declare @polled int=(select count(*) from poll where poll_grade=@gradeid)
declare @earned int = 100.0 * @polled/ @possible
update lr2027Spring..grade set
 earned=@earned
where gradeid=@gradeid
select @earned as earned
go

select * from site
join spice on site_spice=spiceid
join country on site_country=countryid
order by siteid
/*
select * from LR2027Spring..ans
order by ansid desc
select * from LR2027Spring..q
order by qid desc
select * from spice
select * from country
select * from site
order by siteid
*/
insert into act(actname,actlink) values('Spice Jungle','Spice/Jungle.cfm')
