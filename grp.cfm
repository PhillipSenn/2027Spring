<cfscript>
param url.grpid = 0;
form.actid = 0
grpid = val(url.grpid)
grp = queryExecute("
	SELECT grpid, grpname
	FROM grp
	WHERE grpid = :grpid
", {
	grpid: { value: grpid, cfsqltype: 'cf_sql_integer' }
})
if (grp.recordCount) {
	request.title = grp.grpname
}
include '/Inc/header6.cfm'
act = queryExecute("
	SELECT actid, actname, actlink, catname, earned
	FROM act
	LEFT JOIN usr ON usr.id = :id
	LEFT JOIN grade ON grade_usr = usr.usrid AND grade_act = actid
	LEFT JOIN cat ON act_cat = catid
	WHERE act_grp = :grpid
	ORDER BY actsort, actid
", {
	id: { value: request.usr.id, cfsqltype: 'cf_sql_varchar' },
	grpid: { value: grpid, cfsqltype: 'cf_sql_integer' }
})
</cfscript>

<cfoutput>
<div class="card">
	<section>
		<cfif !grp.recordCount>
			<p>Group not found.</p>
		<cfelse>
			<h5>#encodeForHTML(grp.grpname)#</h5>
			<cfif act.recordCount>
				<table>
					<thead>
						<tr>
							<th>Category</th>
							<th>Assignment</th>
							<th class="text-end">Earned</th>
						</tr>
					</thead>
					<cfloop query="act">
						<tr data-actid="#actid#">
							<td>
								#catname#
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
				<p>No assignments in this group.</p>
			</cfif>
		</cfif>
	</section>
</div>
<cfinclude template="/Inc/footer6.cfm">
</cfoutput>
