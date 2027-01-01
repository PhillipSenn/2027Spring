<cfscript>
include '/Inc/header6.cfm'
include '/passwords/gmail.cfm'
act = new dbo.proc().usr('act.where_usr')
</cfscript>

<cfoutput>
<form class="card">
	<header class="theme-primary theme-subtle">
		An email has been sent to #request.usr.email#
	</header>
	<section>
		<cfsavecontent variable="str">
		<table>
			<thead>
				<tr>
					<th>Group</th>
					<th>Category</th>
					<th>Assignment</th>
					<th class="text-end">Earned</th>
				</tr>
			</thead>
			<cfloop query="act">
				<tr data-actid="#actid#">
					<td>#grpname#</td>
					<td>#catname#</td>
					<td>
						<a href="https://PhillipSenn.com#request.home##actlink#?id=#request.usr.id#&actid=#actid#">#actname#</a>
					</td>
					<td class="text-end">
						#earned#
					</td>
				</tr>
			</cfloop>
		</table>
		</cfsavecontent>
		#str#

	</section>
	<input hidden name="id" value="#request.usr.id#">
</div>
<cfset str = request.usr.firstname & ':<p>' & str & '</p>'
	& '<a href="https://PhillipSenn.com#request.home#?id=' & request.usr.id & '">Click here to login</a>.'>

<cfmail
	to="#request.usr.email#"
	from="Professor Senn<Professor.Senn@gmail.com>"
	subject="CSC175"
	type="html"
	server="smtp.gmail.com"
	port="465"
	username="Professor.Senn@gmail.com"
	password="#password#"
	useSSL="true">
	#str#
</cfmail>
<cfinclude template="/Inc/footer6.cfm">
</cfoutput>

