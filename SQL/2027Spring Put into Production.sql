EXEC master.dbo.sp_testlinkedserver N'Production'
EXEC master.dbo.sp_catalogs N'Production'
--EXEC master.dbo.sp_tables_ex
--    @table_server = N'Production'
--    ,@table_catalog = N'lr2027Spring'

delete from Production.lr2027Spring.dbo.act
insert into Production.lr2027Spring.dbo.act(
	   actid,act_grp,act_cat,actname,actlink,actsort,isVisible,actdesc,WeekNo)
select actid,act_grp,act_cat,actname,actlink,actsort,isVisible,actdesc,WeekNo 
from act
order by actid

delete from Production.lr2027Spring.dbo.cat
insert into Production.lr2027Spring.dbo.cat(catid,cat_grp,catname,catsort)
select catid,cat_grp,catname,catsort from cat
order by catid

delete from Production.lr2027Spring.dbo.correct
insert into Production.lr2027Spring.dbo.correct(correctid,correct_ans)
select correctid,correct_ans from correct
order by correctid

--select * from grade

delete from Production.lr2027Spring.dbo.grp
insert into Production.lr2027Spring.dbo.grp(grpid,grpname,grpsort)
select grpid,grpname,grpsort from grp
order by grpid

--select * from guess

--select * from poll

delete from Production.lr2027Spring.dbo.ans
insert into Production.lr2027Spring.dbo.ans(ansid,ans_q,ansname)
select ansid,ans_q,ansname from ans
order by ansid

delete from Production.lr2027Spring.dbo.q
insert into Production.lr2027Spring.dbo.q(qid,q_act,qname,qsort)
select qid,q_act,qname,qsort from q
order by qid

delete from Production.lr2027Spring.dbo.usr
insert into Production.lr2027Spring.dbo.usr(usrid,id,usrname,firstname,email,fontfamily,fontSize,password)
select usrid,id,usrname,firstname,email,fontfamily,fontSize,password from usr
order by usrid

delete from Production.lr2027Spring.dbo.video
insert into Production.lr2027Spring.dbo.video(videoid,video_act,videoname)
select videoid,video_act,videoname from video
order by videoid


-- select * from done
delete from Production.lr2027Spring.dbo.prefill
insert into Production.lr2027Spring.dbo.prefill(prefillid,prefill_act,prefillcell,prefillvalue,prefillformat)
select prefillid,prefill_act,prefillcell,prefillvalue,prefillformat from prefill
order by prefillid

delete from Production.lr2027Spring.dbo.step
insert into Production.lr2027Spring.dbo.step(stepid,step_act,stepname,stephint,stepsort)
select stepid,step_act,stepname,stephint,stepsort from step
order by stepid

delete from Production.lr2027Spring.dbo.test
insert into Production.lr2027Spring.dbo.test(testid,test_step,testcell,testtype,testvalue)
select testid,test_step,testcell,testtype,testvalue from test
order by testid

