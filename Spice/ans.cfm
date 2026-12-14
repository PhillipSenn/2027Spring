<cfscript>
setting showdebugoutput = false;
param form.spiceid = 0;

ans = queryExecute("
	SELECT
		site.siteid,
		country.countryname,
		site.sitename
	FROM SpiceJungle.dbo.site
	INNER JOIN SpiceJungle.dbo.country
		ON country.countryid = site.site_country
	WHERE site.site_spice = :spiceid
	ORDER BY country.countryname
", {
	spiceid: { value: form.spiceid, cfsqltype: "cf_sql_integer" }
});

rows = [];
for (row in ans) {
	item = {};
	item["siteid"] = row.siteid;
	item["countryname"] = row.countryname;
	item["sitename"] = structKeyExists(row, "sitename") && !isNull(row.sitename) ? row.sitename : "";
	arrayAppend(rows, item);
}

cfcontent(type="application/json; charset=utf-8", reset=true);
writeOutput(serializeJSON(rows));
abort;
</cfscript>
