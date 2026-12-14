<cfscript>
setting showdebugoutput = false;
param form.actid = 0;
param form.earned = 0;
grade = new dbo.proc().usr("grade.merge_act", [form.actid, form.earned]);
writeOutput(grade.earned);
</cfscript>
