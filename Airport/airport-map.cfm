<cfscript>
//request.title = "Airports map";
//request.container = "container-fluid";

hickory = { lat: 35.7411, lng: -81.3895 };

airports = queryExecute("
	SELECT
		a.airportid,
		a.ident,
		a.airport_type,
		a.iata_code,
		a.icao_code,
		a.airportname,
		a.municipality,
		a.wikipedia_link,
		a.lat,
		a.lng,
		c.countryname,
		c.code AS country_code
	FROM airport.dbo.airport AS a
	INNER JOIN airport.dbo.country AS c ON c.code = a.iso_country
	WHERE a.airport_type IN (1, 2)
		AND a.lat IS NOT NULL
		AND a.lng IS NOT NULL
	ORDER BY a.airportname
");

include '/Inc/header6.cfm'
include '/Passwords/gmap.cfm'
</cfscript>

<cfoutput>
<article class="airport-map-layout">
	<header class="airport-map-toolbar">
		<div class="btn-group btn-group-sm airport-map-filters" role="group" aria-label="Airport size">
			<label class="btn-check btn-solid theme-danger">
				<input type="checkbox" value="1" id="chkLarge" checked autocomplete="off">
				Large
			</label>
			<label class="btn-check btn-outline theme-primary">
				<input type="checkbox" value="2" id="chkMedium" autocomplete="off">
				Medium
			</label>
		</div>
	</header>
	<div id="map" aria-label="Map of large and medium airports"></div>
	<footer class="text-muted">
		<span id="airportCount">0</span> shown from
		<a href="https://ourairports.com/data/" target="_blank" rel="noopener">OurAirports</a>
	</footer>
</article>

<div hidden>
	<table id="mapped-airports">
		<thead>
			<tr>
				<th>airportid</th>
				<th>ident</th>
				<th>airport_type</th>
				<th>iata</th>
				<th>icao</th>
				<th>name</th>
				<th>city</th>
				<th>country</th>
				<th>country_code</th>
				<th>wikipedia</th>
				<th>lat</th>
				<th>lng</th>
			</tr>
		</thead>
		<tbody>
			<cfloop query="airports">
				<tr>
					<td>#airportid#</td>
					<td>#ident#</td>
					<td>#airport_type#</td>
					<td>#iata_code#</td>
					<td>#icao_code#</td>
					<td>#airportname#</td>
					<td>#municipality#</td>
					<td>#countryname#</td>
					<td>#country_code#</td>
					<td>#wikipedia_link#</td>
					<td>#lat#</td>
					<td>#lng#</td>
				</tr>
			</cfloop>
		</tbody>
	</table>
	<div id="lat">#hickory.lat#</div>
	<div id="lng">#hickory.lng#</div>
	<div id="google-maps-key">#myGoogleKey#</div>
</div>
<cfinclude template="/Inc/footer6.cfm">
</cfoutput>
