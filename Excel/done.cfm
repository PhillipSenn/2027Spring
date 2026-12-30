<cfscript>
setting showdebugoutput = false;
param form.stepid = 0;
param form.sheet = "";

sheet = left(form.sheet, 200000);
</cfscript>
<!--- Called directly so the saved sheet can be longer than a standard varchar parameter. --->
<cfstoredproc procedure="done.merge_step">
	<cfprocparam value="#request.usr.id#" cfsqltype="cf_sql_varchar">
	<cfprocparam value="#int(val(form.stepid))#" cfsqltype="cf_sql_integer">
	<cfprocparam value="#sheet#" cfsqltype="cf_sql_longvarchar">
	<cfprocresult name="grade">
</cfstoredproc>
<cfcontent type="text/plain" reset="true"><cfoutput>#val(grade.earned)#</cfoutput>
