insert into act(act_cat,actname,actlink) values(368,'1.1 Explore the Impact of Virtual Reality','Video/video.cfm')
declare @actid int=scope_identity()
insert into video(video_act,videoname) values(@actid,'https://samcp.cengage.com/Videos/QBJ2D05J0KYEBRKDCYWSB05BNY01WHFN/video.mp4')
insert into q(q_act,qname) values(@actid,'Virtual reality simulates a three-dimensional environment with which users can explore and interact.')
declare @qid int=scope_identity()
insert into ans(ans_q,ansname) values(@qid,'True')
insert into correct(correct_ans) values(scope_identity())
insert into ans(ans_q,ansname) values(@qid,'False')
go
insert into act(act_cat,actname,actlink) values(368,'1.2 Assist Users with Disabilities','Video/video.cfm')
declare @actid int=scope_identity()
insert into video(video_act,videoname) values(@actid,'https://samcp.cengage.com/Videos/WXMSGH2H8FXANVS1SJ1EBZ4UJT100CS3/video.mp4')
insert into q(q_act,qname) values(@actid,'Which of these apps would help a visually impaired person with a visual disability the most?')
declare @qid int=scope_identity()
insert into ans(ans_q,ansname) values(@qid,'A graphic organizer app')
insert into ans(ans_q,ansname) values(@qid,'A database management app')
insert into ans(ans_q,ansname) values(@qid,'A screen reader app')
insert into correct(correct_ans) values(scope_identity())
insert into ans(ans_q,ansname) values(@qid,'A word processing app')
go

insert into act(act_cat,actname,actlink) values(368,'2.1 Using E-Commerce for Personal Transactions','Video/video.cfm')
declare @actid int=scope_identity()
insert into video(video_act,videoname) values(@actid,'https://samcp.cengage.com/Videos/CNSP6LKNW9AUDAWCYE2V96JHGYTL7SPN/video.mp4')
insert into q(q_act,qname) values(@actid,'Helga runs a website on which she sells houseplants. She also earns through pay-per-click advertising that allows search engines to show targeted ads on her site. Which of these products are likely to be advertised on her website? 
Please select all answers that apply. Select all that apply.')
declare @qid int=scope_identity()
insert into ans(ans_q,ansname) values(@qid,'Gardening gloves')
insert into correct(correct_ans) values(scope_identity())
insert into ans(ans_q,ansname) values(@qid,'Terracotta planters')
insert into correct(correct_ans) values(scope_identity())
insert into ans(ans_q,ansname) values(@qid,'Garden scissors')
insert into correct(correct_ans) values(scope_identity())
insert into ans(ans_q,ansname) values(@qid,'Watering cans')
insert into correct(correct_ans) values(scope_identity())
go
insert into act(act_cat,actname,actlink) values(368,'2.2 How Search Engines Work','Video/video.cfm')
declare @actid int=scope_identity()
insert into video(video_act,videoname) values(@actid,'https://samcp.cengage.com/Videos/FMF4ND9BGH3WBBU7C2MEGL1KF6FZAY70/video.mp4')
insert into q(q_act,qname) values(@actid,'Web spiders or crawlers search the Internet for new and updated webpages.')
declare @qid int=scope_identity()
insert into ans(ans_q,ansname) values(@qid,'True')
insert into correct(correct_ans) values(scope_identity())
insert into ans(ans_q,ansname) values(@qid,'False')
go
-- 1 of 4
insert into act(act_cat,actname,actlink) values(368,'Generate content with AI','Video/video.cfm')
declare @actid int=scope_identity()
insert into video(video_act,videoname) values(@actid,'https://samcp.cengage.com/Videos/KQBAD4TJ0MDNMATRSK589JXY4BBME2KV/video.mp4')
insert into q(q_act,qname) values(@actid,'Which of the following actions result in AI generated content?
<strong>Select all that apply.</strong>')
declare @qid int=scope_identity()
insert into ans(ans_q,ansname) values(@qid,'asking a question')
insert into correct(correct_ans) values(scope_identity())
insert into ans(ans_q,ansname) values(@qid,'iterating')
insert into correct(correct_ans) values(scope_identity())
insert into ans(ans_q,ansname) values(@qid,'pausing')
insert into ans(ans_q,ansname) values(@qid,'laughing')
go
-- 2 of 4
insert into act(act_cat,actname,actlink) values(368,'List ways people use artificial intelligence','Video/video.cfm')
declare @actid int=scope_identity()
insert into video(video_act,videoname) values(@actid,'https://samcp.cengage.com/Videos/SB21WPKD6P1YULY253MEGLG625ETS8Z5/video.mp4')
insert into q(q_act,qname) values(@actid,'Which of the following technologies does generative AI include?
<strong>Select all that apply.</strong>')
declare @qid int=scope_identity()
insert into ans(ans_q,ansname) values(@qid,'Automating tasks')
insert into correct(correct_ans) values(scope_identity())
insert into ans(ans_q,ansname) values(@qid,'Data analysis')
insert into correct(correct_ans) values(scope_identity())
insert into ans(ans_q,ansname) values(@qid,'Natural language processing')
insert into correct(correct_ans) values(scope_identity())
insert into ans(ans_q,ansname) values(@qid,'3D printing')
go
-- 3 of 4
insert into act(act_cat,actname,actlink) values(368,'Use Copilot to generate creative text in a Word document','Video/video.cfm')
declare @actid int=scope_identity()
insert into video(video_act,videoname) values(@actid,'https://samcp.cengage.com/Videos/KWCYND3Z3625QUSKRXWLZKGNCG1DTD03/video.mp4')
insert into q(q_act,qname) values(@actid,'Which of the following components are recommended when crafting a prompt in Copilot? 
<strong>Select all that apply.</strong>')
declare @qid int=scope_identity()
insert into ans(ans_q,ansname) values(@qid,'goal')
insert into correct(correct_ans) values(scope_identity())
insert into ans(ans_q,ansname) values(@qid,'recommendations')
insert into ans(ans_q,ansname) values(@qid,'expectations')
insert into correct(correct_ans) values(scope_identity())
insert into ans(ans_q,ansname) values(@qid,'context')
insert into correct(correct_ans) values(scope_identity())
go
-- 4 of 4
insert into act(act_cat,actname,actlink) values(368,'Generate slide content ethically using PowerPoint Copilot','Video/video.cfm')
declare @actid int=scope_identity()
insert into video(video_act,videoname) values(@actid,'https://samcp.cengage.com/Videos/VHEGDH9AK34QGEZXWN1UN1JYTZN7796Q/video.mp4')
insert into q(q_act,qname) values(@actid,'When Copilot suggests topics for a presentation, which of the following can you adjust before proceeding?
<strong>Select all that apply.</strong>')
declare @qid int=scope_identity()
insert into ans(ans_q,ansname) values(@qid,'You can move a topic.')
insert into correct(correct_ans) values(scope_identity())
insert into ans(ans_q,ansname) values(@qid,'You can add a topic.')
insert into correct(correct_ans) values(scope_identity())
insert into ans(ans_q,ansname) values(@qid,'You can choose a slide design for the topic.')
insert into ans(ans_q,ansname) values(@qid,'You can request images for the topic.')
go
/*
select * from cat
order by catname
select * from correct
join ans on correct_ans=ansid
*/
select * from act
order by actid desc
