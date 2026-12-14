<cfscript>
request.title = "Cruise ships map";
request.container = "container-fluid";

cmError = "";
mappedShips = [];
dbShipCount = 0;
fleetCount = 0;

ships = queryExecute("
	SELECT shipid, slug, imo, mmsi, shipname
	FROM cruise.dbo.ship
	ORDER BY shipname
");
dbShipCount = ships.recordCount;

// CruiseMapper fleet JSON needs a session cookie from the homepage first
cfhttp(
	url = "https://www.cruisemapper.com/",
	method = "get",
	result = "homeHttp",
	timeout = 30,
	useragent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
) {
	cfhttpparam(type = "header", name = "Accept", value = "text/html");
}

cookieHeader = "";
if (structKeyExists(homeHttp, "responseheader") && structKeyExists(homeHttp.responseheader, "Set-Cookie")) {
	setCookies = homeHttp.responseheader["Set-Cookie"];
	if (isArray(setCookies)) {
		for (c in setCookies) {
			if (len(cookieHeader)) {
				cookieHeader &= "; ";
			}
			cookieHeader &= listFirst(toString(c), ";");
		}
	} else if (isSimpleValue(setCookies)) {
		cookieHeader = listFirst(toString(setCookies), ";");
	}
}

fleet = [];
fleetUrl = "https://www.cruisemapper.com/map/ships.json"
	& "?minLat=-85&maxLat=85&minLon=-180&maxLon=180&zoom=2"
	& "&filter=1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30"
	& "&t=" & dateDiff("s", createDateTime(1970, 1, 1, 0, 0, 0), now());

cfhttp(
	url = fleetUrl,
	method = "get",
	result = "fleetHttp",
	timeout = 30,
	useragent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
) {
	cfhttpparam(type = "header", name = "Accept", value = "application/json, text/javascript, */*; q=0.01");
	cfhttpparam(type = "header", name = "Referer", value = "https://www.cruisemapper.com/");
	cfhttpparam(type = "header", name = "X-Requested-With", value = "XMLHttpRequest");
	if (len(cookieHeader)) {
		cfhttpparam(type = "header", name = "Cookie", value = cookieHeader);
	}
}

if (val(fleetHttp.statusCode) == 200 && len(fleetHttp.fileContent)) {
	try {
		fleet = deserializeJSON(fleetHttp.fileContent);
		if (!isArray(fleet)) {
			fleet = [];
			cmError = "CruiseMapper fleet response was not a list.";
		}
	} catch (any e) {
		cmError = "Could not parse CruiseMapper fleet JSON.";
	}
} else {
	cmError = "CruiseMapper fleet request failed (#fleetHttp.statusCode#).";
}

fleetCount = arrayLen(fleet);

// Index fleet by IMO and MMSI for matching
byImo = {};
byMmsi = {};
for (f in fleet) {
	if (structKeyExists(f, "imo") && !isNull(f.imo) && val(f.imo)) {
		byImo[toString(f.imo)] = f;
	}
	if (structKeyExists(f, "mmsi") && !isNull(f.mmsi) && val(f.mmsi)) {
		byMmsi[toString(f.mmsi)] = f;
	}
}

for (row in ships) {
	hit = {};
	imoKey = len(trim(toString(row.imo))) ? trim(toString(row.imo)) : "";
	mmsiKey = len(trim(toString(row.mmsi))) ? trim(toString(row.mmsi)) : "";

	if (len(imoKey) && structKeyExists(byImo, imoKey)) {
		hit = byImo[imoKey];
	} else if (len(mmsiKey) && structKeyExists(byMmsi, mmsiKey)) {
		hit = byMmsi[mmsiKey];
	}

	if (!structIsEmpty(hit) && structKeyExists(hit, "lat") && structKeyExists(hit, "lon")
		&& val(hit.lat) != 0 && val(hit.lon) != 0) {
		displayName = len(trim(toString(row.shipname))) ? row.shipname : (
			structKeyExists(hit, "hover") && len(hit.hover) ? hit.hover : row.slug
		);
		arrayAppend(mappedShips, {
			shipid: row.shipid,
			slug: row.slug,
			name: displayName,
			imo: imoKey,
			mmsi: mmsiKey,
			lat: val(hit.lat),
			lng: val(hit.lon),
			destination: structKeyExists(hit, "destination") && !isNull(hit.destination) ? toString(hit.destination) : "",
			sog: structKeyExists(hit, "sog") && !isNull(hit.sog) ? val(hit.sog) : "",
			line: structKeyExists(hit, "ship_line_title") && !isNull(hit.ship_line_title) ? toString(hit.ship_line_title) : ""
		});
	}
}

include "/Inc/header6.cfm";
</cfscript>

<cfoutput>
<article class="ships-map-layout">
	<section>
		<h1 class="h3 mb-1">Cruise ships</h1>
		<p class="text-muted mb-2">
			Mapped #arrayLen(mappedShips)# of #dbShipCount# ships in <code>cruise.ship</code>
			(CruiseMapper fleet had #fleetCount# live positions)
		</p>
		<cfif len(cmError)>
			<div class="alert alert-warning py-2" role="alert">#encodeForHTML(cmError)#</div>
		</cfif>
	</section>
	<div id="map" aria-label="Map of cruise ships from cruise.ship matched to CruiseMapper positions"></div>
	<small class="text-muted">
		Positions from <a href="https://www.cruisemapper.com/" target="_blank" rel="noopener">CruiseMapper</a>
		&middot; matched by IMO / MMSI
	</small>
</article>

<script>
var mappedShips = #serializeJSON(mappedShips)#;

function initMap() {
	var map = new google.maps.Map(document.getElementById("map"), {
		center: { lat: 20, lng: -40 },
		zoom: 2,
		minZoom: 2,
		mapTypeId: "roadmap",
		streetViewControl: false,
		fullscreenControl: true,
		gestureHandling: "greedy"
	});

	var bounds = new google.maps.LatLngBounds();
	var info = new google.maps.InfoWindow();
	var shipIcon = {
		url: "ship-marker.svg",
		scaledSize: new google.maps.Size(36, 36),
		anchor: new google.maps.Point(18, 30)
	};

	function field(ship, key) {
		if (ship[key] !== undefined && ship[key] !== null) {
			return ship[key];
		}
		var upper = key.toUpperCase();
		if (ship[upper] !== undefined && ship[upper] !== null) {
			return ship[upper];
		}
		return "";
	}

	mappedShips.forEach(function (ship) {
		var position = {
			lat: Number(field(ship, "lat")),
			lng: Number(field(ship, "lng"))
		};
		if (!isFinite(position.lat) || !isFinite(position.lng)) {
			return;
		}
		bounds.extend(position);

		var name = field(ship, "name") || "Ship";
		var marker = new google.maps.Marker({
			position: position,
			map: map,
			title: name,
			icon: shipIcon,
			optimized: true
		});

		marker.addListener("click", function () {
			var sog = field(ship, "sog");
			var lines = [
				"<strong>" + name + "</strong>",
				field(ship, "line"),
				"IMO " + (field(ship, "imo") || "—") + " · MMSI " + (field(ship, "mmsi") || "—"),
				field(ship, "destination") ? "Destination: " + field(ship, "destination") : "",
				sog !== "" && sog !== null ? "Speed: " + sog + " kn" : "",
				position.lat.toFixed(5) + ", " + position.lng.toFixed(5)
			].filter(Boolean);
			info.setContent("<div>" + lines.join("<br>") + "</div>");
			info.open({ map: map, anchor: marker });
		});
	});

	if (mappedShips.length) {
		map.fitBounds(bounds, 40);
	}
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
