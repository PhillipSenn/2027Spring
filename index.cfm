<cfscript>
form.actid=0
include '/Inc/header6.cfm'
act = new dbo.proc().usr('act.where_usr')
</cfscript>

<cfoutput>
<div class="card">
	<section>
		<table>
			<thead>
				<tr>
					<th class="text-end">Week</th>
					<th>Group</th>
					<th>Category</th>
					<th>Assignment</th>
					<th class="text-end">Earned</th>
				</tr>
			</thead>
			<cfloop query="act">
				<tr data-actid="#actid#">
					<td class="text-end">
						#weekNo#
					</td>
					<td>
						#grpname#
					</td>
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
	</section>
</div>
<cfinclude template="/Inc/footer6.cfm">
</cfoutput>
