<cfscript>
// JSON helper: CruiseMapper ship detail (ports, destination, eta) — free public endpoints
setting showdebugoutput = false;
param form.imo = "";
param form.mmsi = "";

imo = trim(toString(form.imo));
mmsi = trim(toString(form.mmsi));
result = { ok: false, error: "", ports: [], destination: "", eta: "", cruise: "" };

if (!len(imo) && !len(mmsi)) {
	result.error = "imo or mmsi required";
	writeOutput(serializeJSON(result));
	abort;
}

userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

cfhttp(
	url = "https://www.cruisemapper.com/",
	method = "get",
	result = "homeHttp",
	timeout = 20,
	useragent = userAgent
) {
	cfhttpparam(type = "header", name = "Accept", value = "text/html");
}

cookieHeader = "";
if (structKeyExists(homeHttp, "responseheader") && structKeyExists(homeHttp.responseheader, "Set-Cookie")) {
	setCookies = homeHttp.responseheader["Set-Cookie"];
	if (isArray(setCookies)) {
		for (c in setCookies) {
			if (len(cookieHeader)) cookieHeader &= "; ";
			cookieHeader &= listFirst(toString(c), ";");
		}
	} else if (isSimpleValue(setCookies)) {
		cookieHeader = listFirst(toString(setCookies), ";");
	}
}

detailUrl = "https://www.cruisemapper.com/map/ship.json?zoom=5";
if (len(imo)) detailUrl &= "&imo=" & urlEncodedFormat(imo);
if (len(mmsi)) detailUrl &= "&mmsi=" & urlEncodedFormat(mmsi);

cfhttp(
	url = detailUrl,
	method = "get",
	result = "detailHttp",
	timeout = 20,
	useragent = userAgent
) {
	cfhttpparam(type = "header", name = "Accept", value = "application/json, text/javascript, */*; q=0.01");
	cfhttpparam(type = "header", name = "Referer", value = "https://www.cruisemapper.com/");
	cfhttpparam(type = "header", name = "X-Requested-With", value = "XMLHttpRequest");
	if (len(cookieHeader)) {
		cfhttpparam(type = "header", name = "Cookie", value = cookieHeader);
	}
}

if (val(detailHttp.statusCode) != 200 || !len(detailHttp.fileContent)) {
	result.error = "CruiseMapper detail failed (#detailHttp.statusCode#)";
	writeOutput(serializeJSON(result));
	abort;
}

try {
	detail = deserializeJSON(detailHttp.fileContent);
} catch (any e) {
	result.error = "Could not parse ship detail";
	writeOutput(serializeJSON(result));
	abort;
}

if (structKeyExists(detail, "destination") && !isNull(detail.destination)) {
	result.destination = toString(detail.destination);
}
if (structKeyExists(detail, "eta") && !isNull(detail.eta)) {
	result.eta = toString(detail.eta);
}

// Map itinerary poi → name (path.ports is a subset / different day numbering — never zip by index)
poiNames = {};
if (structKeyExists(detail, "cruise") && isStruct(detail.cruise)) {
	if (structKeyExists(detail.cruise, "name") && !isNull(detail.cruise.name)) {
		result.cruise = toString(detail.cruise.name);
	}
	if (structKeyExists(detail.cruise, "itinerary") && isStruct(detail.cruise.itinerary)) {
		itinKeys = structKeyArray(detail.cruise.itinerary);
		arraySort(itinKeys, "numeric", "asc");
		for (dayKey in itinKeys) {
			stop = detail.cruise.itinerary[dayKey];
			portHtml = structKeyExists(stop, "port") ? toString(stop.port) : "";
			nameMatch = reFindNoCase('class="cs-port[^"]*"[^>]*>([^<]+)<', portHtml, 1, true);
			poiMatch = reFindNoCase('ports/[^"/]*-port-(\d+)', portHtml, 1, true);
			portName = "";
			if (isStruct(nameMatch) && structKeyExists(nameMatch, "len") && arrayLen(nameMatch.len) >= 2 && nameMatch.len[2]) {
				portName = trim(mid(portHtml, nameMatch.pos[2], nameMatch.len[2]));
			}
			if (len(portName) && isStruct(poiMatch) && structKeyExists(poiMatch, "len")
				&& arrayLen(poiMatch.len) >= 2 && poiMatch.len[2]) {
				poiKey = toString(val(mid(portHtml, poiMatch.pos[2], poiMatch.len[2])));
				if (len(poiKey) && poiKey != "0") {
					poiNames[poiKey] = portName;
				}
			}
		}
	}
}

if (structKeyExists(detail, "cruise") && isStruct(detail.cruise)
	&& structKeyExists(detail.cruise, "path") && isStruct(detail.cruise.path)
	&& structKeyExists(detail.cruise.path, "ports") && isArray(detail.cruise.path.ports)) {
	for (p in detail.cruise.path.ports) {
		if (!structKeyExists(p, "lat") || !structKeyExists(p, "lon")) continue;
		if (val(p.lat) == 0 && val(p.lon) == 0) continue;

		dayVal = structKeyExists(p, "day") && !isNull(p.day) ? toString(p.day) : "";
		iconKind = structKeyExists(p, "icon") && !isNull(p.icon) ? toString(p.icon) : "";
		poiVal = structKeyExists(p, "poi") && !isNull(p.poi) ? val(p.poi) : 0;
		poiKey = toString(poiVal);
		portName = structKeyExists(poiNames, poiKey) ? poiNames[poiKey] : "";
		if (!len(portName)) {
			if (iconKind == "start") portName = "Embark";
			else if (iconKind == "end") portName = "Disembark";
			else if (len(dayVal)) portName = "Day " & dayVal;
			else portName = "Port";
		}

		arrayAppend(result.ports, {
			name: portName,
			lat: val(p.lat),
			lng: val(p.lon),
			day: dayVal,
			kind: iconKind,
			poi: poiVal,
			date: structKeyExists(p, "dep_datetime") && !isNull(p.dep_datetime) ? toString(p.dep_datetime) : ""
		});
	}
}

result.ok = true;
cfheader(name = "Content-Type", value = "application/json; charset=utf-8");
writeOutput(serializeJSON(result));
abort;
</cfscript>
