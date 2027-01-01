<cfscript>
setting showdebugoutput = false;
param form.actid = 0;
param form.ansid = 0;

proc = new dbo.proc();
grade = proc.usr("guess.merge_ans", int(val(form.ansid)));

// Until guess.merge_ans returns earned, read the grade it just saved.
if (!isQuery(grade) || !listFindNoCase(grade.columnList, "earned")) {
	grade = proc.usr("grade.where_act", int(val(form.actid)));
}
earned = 0;
if (isQuery(grade) && grade.recordCount && !isNull(grade.earned[1])) earned = val(grade.earned[1]);
</cfscript>
<cfcontent type="text/plain" reset="true"><cfoutput>#earned#</cfoutput>
