<cfscript>
setting showdebugoutput = false;
param form.actid = 0;
param form.spiceid = 0;
grade = new dbo.proc().usr('SpiceJungle.poll.merge_spice', [form.actid, form.spiceid])
writeOutput(grade.earned)
</cfscript>
