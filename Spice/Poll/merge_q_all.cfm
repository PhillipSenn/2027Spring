<cfscript>
setting showdebugoutput = false;
grade = new dbo.proc().usr('poll.merge_q_all', form.qid)
writeOutput(grade.earned)
</cfscript>
