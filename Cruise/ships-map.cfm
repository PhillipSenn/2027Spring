<cfscript>
request.title = "Cruise ships map";
request.container = "container-fluid";

cmError = "";
mappedShips = [];
dbShipCount = 0;
fleetCount = 0;
updatedCount = 0;
photoFetchedCount = 0;
photoFetchLimit = 40; // per page load; photos are cached in cruise.dbo.ship.photo
userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

ships = queryExecute("
	SELECT shipid, slug, imo, mmsi, shipname, photo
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
	useragent = userAgent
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
	useragent = userAgent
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
		shipLat = val(hit.lat);
		shipLng = val(hit.lon);
		displayName = len(trim(toString(row.shipname))) ? row.shipname : (
			structKeyExists(hit, "hover") && len(hit.hover) ? hit.hover : row.slug
		);
		shipPhoto = len(trim(toString(row.photo))) ? trim(toString(row.photo)) : "";

		// Photos come from per-ship detail JSON, not the fleet list. Cache in dbo.ship.photo.
		if (!len(shipPhoto) && photoFetchedCount < photoFetchLimit && (len(imoKey) || len(mmsiKey))) {
			detailUrl = "https://www.cruisemapper.com/map/ship.json?zoom=5";
			if (len(imoKey)) {
				detailUrl &= "&imo=" & urlEncodedFormat(imoKey);
			}
			if (len(mmsiKey)) {
				detailUrl &= "&mmsi=" & urlEncodedFormat(mmsiKey);
			}
			cfhttp(
				url = detailUrl,
				method = "get",
				result = "detailHttp",
				timeout = 15,
				useragent = userAgent
			) {
				cfhttpparam(type = "header", name = "Accept", value = "application/json, text/javascript, */*; q=0.01");
				cfhttpparam(type = "header", name = "Referer", value = "https://www.cruisemapper.com/");
				cfhttpparam(type = "header", name = "X-Requested-With", value = "XMLHttpRequest");
				if (len(cookieHeader)) {
					cfhttpparam(type = "header", name = "Cookie", value = cookieHeader);
				}
			}
			photoFetchedCount++;
			if (val(detailHttp.statusCode) == 200 && len(detailHttp.fileContent)) {
				try {
					detail = deserializeJSON(detailHttp.fileContent);
					if (structKeyExists(detail, "image") && len(trim(toString(detail.image)))) {
						imgPath = trim(toString(detail.image));
						if (left(imgPath, 4) == "http") {
							shipPhoto = imgPath;
						} else {
							shipPhoto = "https://www.cruisemapper.com" & (left(imgPath, 1) == "/" ? imgPath : "/" & imgPath);
						}
					}
				} catch (any e) {}
			}
		}

		if (len(shipPhoto)) {
			queryExecute("
				UPDATE cruise.dbo.ship
				SET lat = :lat, lng = :lng, photo = :photo
				WHERE shipid = :shipid
			", {
				lat: { value: shipLat, cfsqltype: "cf_sql_decimal", scale: 6 },
				lng: { value: shipLng, cfsqltype: "cf_sql_decimal", scale: 6 },
				photo: { value: shipPhoto, cfsqltype: "cf_sql_varchar" },
				shipid: { value: row.shipid, cfsqltype: "cf_sql_integer" }
			});
		} else {
			queryExecute("
				UPDATE cruise.dbo.ship
				SET lat = :lat, lng = :lng
				WHERE shipid = :shipid
			", {
				lat: { value: shipLat, cfsqltype: "cf_sql_decimal", scale: 6 },
				lng: { value: shipLng, cfsqltype: "cf_sql_decimal", scale: 6 },
				shipid: { value: row.shipid, cfsqltype: "cf_sql_integer" }
			});
		}
		updatedCount++;

		arrayAppend(mappedShips, {
			shipid: row.shipid,
			slug: row.slug,
			name: displayName,
			imo: imoKey,
			mmsi: mmsiKey,
			lat: shipLat,
			lng: shipLng,
			photo: shipPhoto,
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
	<header class="h3 mb-1">Cruise ships</header>
	<section>
		<p class="text-muted mb-2">
			Mapped #arrayLen(mappedShips)# of #dbShipCount# ships in <code>cruise.ship</code>
			&middot; updated lat/lng for #updatedCount#
			&middot; fetched #photoFetchedCount# new photos this load
			(CruiseMapper fleet had #fleetCount# live positions)
		</p>
		<cfif len(cmError)>
			<div class="alert alert-warning py-2" role="alert">#encodeForHTML(cmError)#</div>
		</cfif>
	</section>
	<div id="map" aria-label="Map of cruise ships from cruise.ship matched to CruiseMapper positions"></div>
	<footer class="text-muted">
		Positions from <a href="https://www.cruisemapper.com/" target="_blank" rel="noopener">CruiseMapper</a>
		&middot; matched by IMO / MMSI
	</footer>
</article>

<script>
var mappedShips = #serializeJSON(mappedShips)#;
var detailUrl = "ship-detail.cfm";
var portDetailUrl = "port-detail.cfm";
var sessionId = #serializeJSON(structKeyExists(form, "id") ? toString(form.id) : "")#;

function initMap() {
	var map = new google.maps.Map(document.getElementById("map"), {
		center: { lat: 20, lng: -40 },
		zoom: 2,
		minZoom: 3,
		mapTypeId: "roadmap",
		streetViewControl: false,
		fullscreenControl: true,
		gestureHandling: "greedy"
	});

	var bounds = new google.maps.LatLngBounds();
	var info = new google.maps.InfoWindow();
	var portInfo = new google.maps.InfoWindow();
	var portMarkers = [];
	var activeShipKey = "";
	var portsLocked = false;
	var fallbackIcon = {
		url: "ship-marker.svg",
		scaledSize: new google.maps.Size(36, 36),
		anchor: new google.maps.Point(18, 30)
	};
	var portIcon = {
		url: "https://maps.gstatic.com/mapfiles/ms/icons/blue-dot.png"
	};
	var portStartIcon = {
		url: "https://maps.gstatic.com/mapfiles/ms/icons/green-dot.png"
	};
	var portEndIcon = {
		url: "https://maps.gstatic.com/mapfiles/ms/icons/red-dot.png"
	};

	function clearPortMarkers() {
		portMarkers.forEach(function (m) {
			m.setMap(null);
		});
		portMarkers = [];
	}

	function clearSelection() {
		activeShipKey = "";
		portsLocked = false;
		clearPortMarkers();
		info.close();
		portInfo.close();
	}

	function closePopovers() {
		info.close();
		portInfo.close();
	}

	map.addListener("click", function () {
		// Locked pins stay until another ship is clicked; map click only dismisses popovers.
		if (portsLocked) {
			closePopovers();
			return;
		}
		clearSelection();
	});
	info.addListener("closeclick", function () {
		info.close();
	});
	portInfo.addListener("closeclick", function () {
		portInfo.close();
	});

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

	function shipKey(ship) {
		return String(field(ship, "imo") || "") + "|" + String(field(ship, "mmsi") || "") + "|" + String(field(ship, "shipid") || "");
	}

	function markerIcon(photoUrl) {
		if (photoUrl) {
			return {
				url: photoUrl,
				scaledSize: new google.maps.Size(40, 40),
				anchor: new google.maps.Point(20, 20)
			};
		}
		return fallbackIcon;
	}

	function kindLabel(kind) {
		if (kind === "start") return "Embark";
		if (kind === "end") return "Disembark";
		return "Port call";
	}

	function renderPortPopover(port, marker, detail) {
		var name = (detail && field(detail, "title")) || field(port, "name") || "Port";
		var kind = field(port, "kind");
		var day = field(port, "day");
		var url = detail ? field(detail, "url") : "";
		var cover = detail ? field(detail, "cover") : "";
		var country = detail ? field(detail, "country") : "";
		var weatherHtml = detail ? (field(detail, "weatherHtml") || field(detail, "WEATHERHTML") || "") : "";
		var localtime = detail ? field(detail, "localtime") : "";

		var header;
		if (url) {
			header = document.createElement("a");
			header.href = url;
			header.target = "_blank";
			header.rel = "noopener";
			header.addEventListener("click", function (e) {
				e.stopPropagation();
			});
		} else {
			header = document.createElement("div");
		}
		header.textContent = name;
		header.style.fontWeight = "700";
		header.style.fontSize = "1rem";
		header.style.margin = "0";
		header.style.paddingRight = "0.5rem";
		if (url) {
			header.style.color = "##0d6efd";
			header.style.textDecoration = "none";
		}

		var body = document.createElement("div");
		if (cover) {
			var img = document.createElement("img");
			img.src = cover;
			img.alt = name;
			img.style.width = "180px";
			img.style.maxWidth = "100%";
			img.style.height = "auto";
			img.style.borderRadius = "4px";
			img.style.display = "block";
			img.style.marginBottom = "8px";
			body.appendChild(img);
		}

		var lines = [
			kindLabel(kind),
			country,
			day ? "Day " + day : "",
			localtime ? "Local time: " + localtime : "",
			detail ? "" : "Loading port details…"
		].filter(Boolean);
		lines.forEach(function (line) {
			var row = document.createElement("div");
			row.textContent = line;
			body.appendChild(row);
		});

		if (weatherHtml) {
			var weather = document.createElement("div");
			weather.style.marginTop = "8px";
			weather.innerHTML = weatherHtml;
			body.appendChild(weather);
		}

		info.close();
		portInfo.setHeaderContent(header);
		portInfo.setContent(body);
		portInfo.open({ map: map, anchor: marker });
	}

	function openPortPopover(port, marker) {
		renderPortPopover(port, marker, null);
		var poi = field(port, "poi");
		if (!poi) return;
		var params = new URLSearchParams();
		if (sessionId) params.set("id", sessionId);
		params.set("poi", String(poi));
		fetch(portDetailUrl + "?" + params.toString())
			.then(function (r) { return r.json(); })
			.then(function (data) {
				var ok = data.ok === true || data.OK === true;
				if (!ok) return;
				renderPortPopover(port, marker, data);
			})
			.catch(function () {});
	}

	function showPorts(ports) {
		clearPortMarkers();
		portInfo.close();
		(ports || []).forEach(function (p) {
			var lat = Number(field(p, "lat"));
			var lng = Number(field(p, "lng"));
			if (!isFinite(lat) || !isFinite(lng)) return;
			var kind = field(p, "kind");
			var icon = portIcon;
			if (kind === "start") icon = portStartIcon;
			else if (kind === "end") icon = portEndIcon;
			var m = new google.maps.Marker({
				position: { lat: lat, lng: lng },
				map: map,
				title: field(p, "name") || "Port",
				icon: icon,
				zIndex: 10
			});
			m.addListener("click", function (event) {
				if (event && event.stop) event.stop();
				openPortPopover(p, m);
			});
			portMarkers.push(m);
		});
	}

	function openPopover(ship, position, data) {
		var name = field(ship, "name") || "Ship";
		var photo = field(ship, "photo");
		var sog = field(ship, "sog");
		var dest = (data && field(data, "destination")) || field(ship, "destination");
		var eta = data ? field(data, "eta") : "";
		var cruise = data ? field(data, "cruise") : "";
		var ports = data ? (data.ports || data.PORTS || []) : [];

		var header = document.createElement("div");
		header.textContent = name;
		header.style.fontWeight = "700";
		header.style.fontSize = "1rem";
		header.style.margin = "0";
		header.style.paddingRight = "0.5rem";

		var lines = [
			field(ship, "line"),
			"IMO " + (field(ship, "imo") || "—") + " · MMSI " + (field(ship, "mmsi") || "—"),
			cruise,
			dest ? "Destination: " + dest : "",
			eta ? "ETA: " + eta : "",
			sog !== "" && sog !== null ? "Speed: " + sog + " kn" : "",
			position.lat.toFixed(5) + ", " + position.lng.toFixed(5)
		].filter(Boolean);
		if (data && ports.length) {
			lines.push(ports.length + " itinerary port pins shown");
		}

		var body = document.createElement("div");
		if (photo) {
			var img = document.createElement("img");
			img.src = photo;
			img.alt = "";
			img.style.width = "120px";
			img.style.height = "auto";
			img.style.borderRadius = "4px";
			img.style.display = "block";
			img.style.marginBottom = "6px";
			body.appendChild(img);
		}
		lines.forEach(function (line) {
			var row = document.createElement("div");
			row.textContent = line;
			body.appendChild(row);
		});

		info.setHeaderContent(header);
		info.setContent(body);
	}

	function loadShipDetail(ship) {
		var params = new URLSearchParams();
		if (sessionId) params.set("id", sessionId);
		var imo = field(ship, "imo");
		var mmsi = field(ship, "mmsi");
		if (imo) params.set("imo", imo);
		if (mmsi) params.set("mmsi", mmsi);
		return fetch(detailUrl + "?" + params.toString())
			.then(function (r) { return r.json(); })
			.then(function (data) {
				var ok = data.ok === true || data.OK === true;
				if (!ok) return null;
				return data;
			})
			.catch(function () {
				return null;
			});
	}

	function showShipPorts(ship) {
		var key = shipKey(ship);
		if (portsLocked || key === activeShipKey) return;
		activeShipKey = key;
		info.close();
		portInfo.close();
		clearPortMarkers();
		loadShipDetail(ship).then(function (data) {
			if (!data || portsLocked || shipKey(ship) !== activeShipKey) return;
			showPorts(data.ports || data.PORTS || []);
		});
	}

	function openShipPopover(ship, position, marker) {
		var key = shipKey(ship);
		portsLocked = true;
		activeShipKey = key;
		portInfo.close();
		openPopover(ship, position, null);
		info.open({ map: map, anchor: marker });
		loadShipDetail(ship).then(function (data) {
			if (!data || shipKey(ship) !== activeShipKey) return;
			showPorts(data.ports || data.PORTS || []);
			openPopover(ship, position, data);
			info.open({ map: map, anchor: marker });
		});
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
		var photo = field(ship, "photo");
		var marker = new google.maps.Marker({
			position: position,
			map: map,
			title: name,
			icon: markerIcon(photo),
			optimized: true
		});

		marker.addListener("mouseover", function () {
			showShipPorts(ship);
		});

		marker.addListener("click", function (event) {
			if (event && event.stop) event.stop();
			openShipPopover(ship, position, marker);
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
