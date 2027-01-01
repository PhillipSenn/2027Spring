<cfscript>
setting showdebugoutput = false;
param url.actid = 0;

if (val(url.actid)) {
	new dbo.proc().usr("grade.reset_act", int(val(url.actid)));
}
</cfscript>
<cfcontent type="text/plain" reset="true">0
