<cfscript>
param url.catid = 0;
form.actid = 0
catid = val(url.catid)
cat = queryExecute("
	SELECT catid, catname
	FROM cat
	WHERE catid = :catid
", {
	catid: { value: catid, cfsqltype: 'cf_sql_integer' }
})
if (cat.recordCount) {
	request.title = cat.catname
}
include '/Inc/header6.cfm'
act = queryExecute("
	SELECT actid, actname, actlink, grpname, earned
	FROM act
	LEFT JOIN usr ON usr.id = :id
	LEFT JOIN grade ON grade_usr = usr.usrid AND grade_act = actid
	LEFT JOIN grp ON act_grp = grpid
	WHERE act_cat = :catid
	ORDER BY actsort, actid
", {
	id: { value: request.usr.id, cfsqltype: 'cf_sql_varchar' },
	catid: { value: catid, cfsqltype: 'cf_sql_integer' }
})
</cfscript>

<cfoutput>
<div class="card">
	<section>
		<cfif !cat.recordCount>
			<p>Category not found.</p>
		<cfelse>
			<h5>#encodeForHTML(cat.catname)#</h5>
			<cfif act.recordCount>
				<table>
					<thead>
						<tr>
							<th>Group</th>
							<th>Assignment</th>
							<th class="text-end">Earned</th>
						</tr>
					</thead>
					<cfloop query="act">
						<tr data-actid="#actid#">
							<td>
								#grpname#
							</td>
							<td>
								<a href="#actlink##find('?', actlink) ? '&' : '?'#id=#request.usr.id#&actid=#actid#">#actname#</a>
							</td>
							<td class="text-end">
								#earned#
							</td>
						</tr>
					</cfloop>
				</table>
			<cfelse>
				<p>No assignments in this category.</p>
			</cfif>
		</cfif>
	</section>
</div>
<cfinclude template="/Inc/footer6.cfm">
</cfoutput>
