<cfscript>
request.title = "Viking Octantis map";
request.container = "container-fluid";

shipMmsi = "259070000";
cruiseMapperUrl = "https://www.cruisemapper.com/ships/Viking-Octantis-1805";
cmError = "";
// Fallback placeholder near Antarctic Peninsula if CruiseMapper is unavailable
shipLat = -64.5;
shipLon = -61.75;
shipSummary = "";
shipReported = "";
shipDestination = "";
hasLivePosition = false;

cfhttp(
	url = cruiseMapperUrl,
	method = "get",
	result = "cmHttp",
	timeout = 30,
	useragent = "Mozilla/5.0 (compatible; 2027Spring/1.0; educational)"
) {
	cfhttpparam(type = "header", name = "Accept", value = "text/html");
}

if (val(cmHttp.statusCode) == 200 && len(cmHttp.fileContent)) {
	cmHtml = cmHttp.fileContent;
	mapMatch = reFindNoCase(
		'"shipCurrentPositionMap"\s*:\s*\{[^}]*"lat"\s*:\s*([\-0-9.]+)[^}]*"lon"\s*:\s*([\-0-9.]+)',
		cmHtml,
		1,
		true
	);
	if (isStruct(mapMatch) && structKeyExists(mapMatch, "len") && arrayLen(mapMatch.len) >= 3 && mapMatch.len[1]) {
		shipLat = val(mid(cmHtml, mapMatch.pos[2], mapMatch.len[2]));
		shipLon = val(mid(cmHtml, mapMatch.pos[3], mapMatch.len[3]));
		hasLivePosition = true;

		locMatch = reFindNoCase(
			"current location of Viking Octantis is in ([^.]+)\.\s*The AIS position was last reported ([^.]+)\.",
			cmHtml,
			1,
			true
		);
		if (isStruct(locMatch) && structKeyExists(locMatch, "len") && arrayLen(locMatch.len) >= 3 && locMatch.len[1]) {
			shipSummary = trim(mid(cmHtml, locMatch.pos[2], locMatch.len[2]));
			shipReported = trim(mid(cmHtml, locMatch.pos[3], locMatch.len[3]));
			destMatch = reFindNoCase("en route to ([A-Z0-9 \-]+)", shipSummary, 1, true);
			if (isStruct(destMatch) && structKeyExists(destMatch, "len") && arrayLen(destMatch.len) >= 2 && destMatch.len[2]) {
				shipDestination = trim(mid(shipSummary, destMatch.pos[2], destMatch.len[2]));
			}
		}
	} else {
		cmError = "CruiseMapper page loaded, but no coordinates were found. Showing placeholder.";
	}
} else {
	cmError = "CruiseMapper request failed (#cmHttp.statusCode#). Showing placeholder.";
}

include "/Inc/header6.cfm";
</cfscript>

<cfoutput>
<article class="octantis-map-layout">
	<section>
		<h1 class="h3 mb-1">Viking Octantis</h1>
		<p class="text-muted mb-2">
			<cfif hasLivePosition>
				#numberFormat(shipLat, "0.000000")#, #numberFormat(shipLon, "0.000000")#
				<cfif len(shipReported)>
					&middot; AIS reported #encodeForHTML(shipReported)#
				</cfif>
				<cfif len(shipDestination)>
					&middot; en route to #encodeForHTML(shipDestination)#
				</cfif>
			<cfelse>
				Placeholder position #numberFormat(shipLat, "0.000000")#, #numberFormat(shipLon, "0.000000")#
			</cfif>
		</p>
		<cfif len(cmError)>
			<div class="alert alert-warning py-2" role="alert">#encodeForHTML(cmError)#</div>
		</cfif>
	</section>
	<div id="map" aria-label="Map showing Viking Octantis position"></div>
	<small class="text-muted">
		Position from <a href="#encodeForHTMLAttribute(cruiseMapperUrl)#" target="_blank" rel="noopener">CruiseMapper</a>
		&middot; MMSI #encodeForHTML(shipMmsi)#
	</small>
</article>

<script>
var octantisPosition = {
	lat: #numberFormat(shipLat, "0.000000")#,
	lng: #numberFormat(shipLon, "0.000000")#,
	title: "Viking Octantis",
	summary: #serializeJSON(shipSummary)#,
	reported: #serializeJSON(shipReported)#,
	destination: #serializeJSON(shipDestination)#,
	live: #hasLivePosition ? "true" : "false"#
};

function initMap() {
	var map = new google.maps.Map(document.getElementById("map"), {
		center: octantisPosition,
		zoom: 5,
		mapTypeId: "hybrid",
		streetViewControl: false,
		fullscreenControl: true,
		gestureHandling: "greedy"
	});

	var marker = new google.maps.Marker({
		position: octantisPosition,
		map: map,
		title: octantisPosition.title,
		icon: {
			url: "ship-marker.svg",
			scaledSize: new google.maps.Size(48, 48),
			anchor: new google.maps.Point(24, 40)
		}
	});

	var lines = ["<strong>Viking Octantis</strong>"];
	if (octantisPosition.summary) {
		lines.push(octantisPosition.summary);
	}
	if (octantisPosition.destination) {
		lines.push("Destination: " + octantisPosition.destination);
	}
	if (octantisPosition.reported) {
		lines.push("AIS reported " + octantisPosition.reported);
	}
	if (!octantisPosition.live) {
		lines.push("Placeholder position (live fix unavailable)");
	}
	lines.push(octantisPosition.lat.toFixed(5) + ", " + octantisPosition.lng.toFixed(5));

	var info = new google.maps.InfoWindow({
		content: "<div>" + lines.join("<br>") + "</div>"
	});
	info.open({ map: map, anchor: marker });
	marker.addListener("click", function () {
		info.open({ map: map, anchor: marker });
	});
}

function googleMapsError() {
	document.getElementById("map").textContent = "Google Maps could not be loaded. Check your API key.";
}
</script>
<cfinclude template="/Passwords/gmap.cfm">
<script async onerror="googleMapsError()"
	src="https://maps.googleapis.com/maps/api/js?key=#myGoogleKey#&amp;callback=initMap&amp;loading=async">
</script>
<cfinclude template="/Inc/footer6.cfm">
</cfoutput>
