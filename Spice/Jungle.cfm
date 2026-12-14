<cfscript>
param form.actid = 0;
request.container = 'container-fluid';
q = queryExecute("
	SELECT spiceid, spicename
	FROM SpiceJungle.dbo.spice
	ORDER BY spicename
");
polled = queryExecute("
	SELECT poll.poll_spice
	FROM SpiceJungle.dbo.poll
	INNER JOIN grade
		ON grade.gradeid = poll.poll_grade
	WHERE grade.grade_usr = :usrid
	AND grade.grade_act = :actid
", {
	usrid: { value: request.usr.usrid, cfsqltype: "cf_sql_integer" },
	actid: { value: form.actid, cfsqltype: "cf_sql_integer" }
});
polledList = valueList(polled.poll_spice);
countryAliasesJson = fileRead(expandPath('country-aliases.json'), 'utf-8');
include '/Inc/header6.cfm';
</cfscript>

<cfoutput>
<article class="map-layout">
	<section class="map-panel">
		<aside class="spice-sidebar">
			<form id="spice-form" class="spice-list" autocomplete="off">
				<div class="btn-group-vertical w-100" role="group" aria-label="Spices">
					<cfloop query="q">
						<label class="btn-check #(listFind(polledList, spiceid) ? 'btn-subtle' : 'btn-outline')# theme-primary">
							<input type="radio" name="spiceid" value="#spiceid#" autocomplete="off">
							#encodeForHTML(spicename)#
						</label>
					</cfloop>
				</div>
			</form>
		</aside>
		<div id="map" aria-label="World map of spice countries of origin"></div>
	</section>
</article>

<script type="application/json" id="country-aliases">#countryAliasesJson#</script>
<cfinclude template="/Passwords/gmap.cfm">
<script>
var googleMapsLoaded = false;
function initMap() {
	googleMapsLoaded = true;
}
</script>
<script async onerror="googleMapsError()"
	src="https://maps.googleapis.com/maps/api/js?key=#myGoogleKey#&amp;callback=initMap&amp;loading=async">
</script>
<cfinclude template="/Inc/footer6.cfm">
</cfoutput>
