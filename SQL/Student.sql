use LR2027Spring
declare @qid int
insert into act(actname,actlink) values('Student Database','MS-Access/student.cfm') -- 100354
declare @actid int=scope_identity()
insert into q(q_act,qname) values(@actid,'curriculum')
select @qid=scope_identity()
insert into ans(ans_q,ansname) values(@qid,'curriculumid')
insert into ans(ans_q,ansname) values(@qid,'curriculumName')
insert into q(q_act,qname) values(@actid,'standing')
select @qid=scope_identity()
insert into ans(ans_q,ansname) values(@qid,'standingid')
insert into ans(ans_q,ansname) values(@qid,'standingName')
insert into q(q_act,qname) values(@actid,'student')
select @qid=scope_identity()
insert into ans(ans_q,ansname) values(@qid,'studentid')
insert into ans(ans_q,ansname) values(@qid,'studentName')
insert into ans(ans_q,ansname) values(@qid,'student_curriculum')
insert into ans(ans_q,ansname) values(@qid,'student_standing')
select * from act
order by actid desc
go
use student
create table curriculum
(curriculumid int identity(1001,1) primary key
,curriculumname varchar(max)
)
go
insert into curriculum(curriculumname) values('Computer Science')
insert into curriculum(curriculumname) values('Jouranalism')
insert into curriculum(curriculumname) values('Library & Information Studies')
go
create table standing
(standingid int identity(101,1) primary key
,standingname varchar(max)
)
go
insert into standing(standingname) values('Freshman')
insert into standing(standingname) values('Sophomore')
insert into standing(standingname) values('Junior')
insert into standing(standingname) values('Senior')
insert into standing(standingname) values('Masters')
insert into standing(standingname) values('Professor')
go
create table student
(studentid int identity primary key
,studentname nvarchar(max)
,student_standing int
,student_curriculum int
)
go
insert into student(studentname)
select usrname 
from lr2027spring..usr

select * from student
