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

mappedAirports = [];
for (row in airports) {
	arrayAppend(mappedAirports, {
		airportid: row.airportid,
		ident: row.ident,
		airportType: val(row.airport_type),
		iata: len(trim(toString(row.iata_code))) ? trim(toString(row.iata_code)) : "",
		icao: len(trim(toString(row.icao_code))) ? trim(toString(row.icao_code)) : "",
		name: row.airportname,
		city: len(trim(toString(row.municipality))) ? trim(toString(row.municipality)) : "",
		country: row.countryname,
		countryCode: row.country_code,
		wikipedia: len(trim(toString(row.wikipedia_link))) ? trim(toString(row.wikipedia_link)) : "",
		lat: val(row.lat),
		lng: val(row.lng)
	});
}

include "/Inc/header6.cfm";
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

<script type="application/json" id="mapped-airports">#serializeJSON(mappedAirports)#</script>
<script type="application/json" id="map-center">#serializeJSON(hickory)#</script>
<cfinclude template="/Passwords/gmap.cfm">
<script type="application/json" id="google-maps-key">#serializeJSON(myGoogleKey)#</script>
<cfinclude template="/Inc/footer6.cfm">
</cfoutput>
