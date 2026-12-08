<cfscript>
setting showdebugoutput = false;
param form.qid = 0;

ans = new dbo.proc().exec('ans.where_q', form.qid);
rows = [];
for (row in ans) {
	item = {};
	item["ansid"] = row.ansid;
	item["ansname"] = row.ansname;
	item["ansdesc"] = structKeyExists(row, "ansdesc") && !isNull(row.ansdesc) ? row.ansdesc : "";
	item["anssort"] = structKeyExists(row, "anssort") && !isNull(row.anssort) ? row.anssort : "";
	arrayAppend(rows, item);
}

cfcontent(type="application/json; charset=utf-8", reset=true);
writeOutput(serializeJSON(rows));
abort;
</cfscript>
