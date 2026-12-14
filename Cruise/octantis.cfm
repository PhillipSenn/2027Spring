<cfscript>
request.title = "Viking Octantis itinerary";

shipMmsi = "259070000";
shipImo = "9863194";
cruiseMapperUrl = "https://www.cruisemapper.com/ships/Viking-Octantis-1805";
cmError = "";
aisPosition = {};
cmCruiseTitle = "";
cmItinerary = [];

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
		aisPosition.lat = val(mid(cmHtml, mapMatch.pos[2], mapMatch.len[2]));
		aisPosition.lon = val(mid(cmHtml, mapMatch.pos[3], mapMatch.len[3]));
		aisPosition.mmsi = shipMmsi;
		aisPosition.imo = shipImo;
		aisPosition.page_url = cruiseMapperUrl;

		locMatch = reFindNoCase(
			"current location of Viking Octantis is in ([^.]+)\.\s*The AIS position was last reported ([^.]+)\.",
			cmHtml,
			1,
			true
		);
		if (isStruct(locMatch) && structKeyExists(locMatch, "len") && arrayLen(locMatch.len) >= 3 && locMatch.len[1]) {
			aisPosition.summary = trim(mid(cmHtml, locMatch.pos[2], locMatch.len[2]));
			aisPosition.reported = trim(mid(cmHtml, locMatch.pos[3], locMatch.len[3]));
			destMatch = reFindNoCase("en route to ([A-Z0-9 \-]+)", aisPosition.summary, 1, true);
			if (isStruct(destMatch) && structKeyExists(destMatch, "len") && arrayLen(destMatch.len) >= 2 && destMatch.len[2]) {
				aisPosition.destination = trim(mid(aisPosition.summary, destMatch.pos[2], destMatch.len[2]));
			}
		}
	} else {
		cmError = "CruiseMapper page loaded, but no coordinates were found.";
	}

	titleMatch = reFindNoCase(
		"current cruise is[^<]*<strong>([^<]+)</strong>\.\s*The itinerary begins on\s*<strong>([^<]+)</strong>\s*and ends on\s*<strong>([^<]+)</strong>",
		cmHtml,
		1,
		true
	);
	if (isStruct(titleMatch) && structKeyExists(titleMatch, "len") && arrayLen(titleMatch.len) >= 4 && titleMatch.len[1]) {
		cmCruiseTitle = trim(mid(cmHtml, titleMatch.pos[2], titleMatch.len[2]));
		aisPosition.cruise_from = trim(mid(cmHtml, titleMatch.pos[3], titleMatch.len[3]));
		aisPosition.cruise_to = trim(mid(cmHtml, titleMatch.pos[4], titleMatch.len[4]));
	}

	tableMatch = reFindNoCase(
		'<table class="table table-bordered">(.*?)</table>',
		cmHtml,
		1,
		true
	);
	if (isStruct(tableMatch) && structKeyExists(tableMatch, "len") && arrayLen(tableMatch.len) >= 2 && tableMatch.len[2]) {
		tableHtml = mid(cmHtml, tableMatch.pos[2], tableMatch.len[2]);
		rowMatches = reFindNoCase(
			'<tr><td class="date">([^<]+)</td><td class="text">(.*?)</td></tr>',
			tableHtml,
			1,
			true
		);
		startPos = 1;
		while (isStruct(rowMatches) && structKeyExists(rowMatches, "len") && arrayLen(rowMatches.len) >= 3 && rowMatches.len[1]) {
			dateText = trim(mid(tableHtml, rowMatches.pos[2], rowMatches.len[2]));
			cellHtml = mid(tableHtml, rowMatches.pos[3], rowMatches.len[3]);
			portText = reReplace(cellHtml, "<[^>]+>", " ", "all");
			portText = replaceNoCase(portText, "&nbsp;", " ", "all");
			portText = replaceNoCase(portText, "&amp;", "&", "all");
			portText = trim(reReplace(portText, "\s+", " ", "all"));
			portText = reReplaceNoCase(portText, "\s*hotels\s*$", "");
			arrayAppend(cmItinerary, { date: dateText, port: portText });
			startPos = rowMatches.pos[1] + rowMatches.len[1];
			rowMatches = reFindNoCase(
				'<tr><td class="date">([^<]+)</td><td class="text">(.*?)</td></tr>',
				tableHtml,
				startPos,
				true
			);
		}
	}
} else {
	cmError = "CruiseMapper request failed (#cmHttp.statusCode#).";
}

include "/Inc/header6.cfm";
</cfscript>

<cfoutput>
<div class="card">
	<section>
		<h1 class="h3">Viking Octantis</h1>
		<p class="text-muted mb-3">Live position and current cruise from CruiseMapper</p>

		<cfif len(cmError)>
			<div class="alert alert-warning" role="alert">#encodeForHTML(cmError)#</div>
		</cfif>

		<cfif !structIsEmpty(aisPosition) && structKeyExists(aisPosition, "lat")>
			<div class="mb-4 p-3 border rounded">
				<h2 class="h5 mb-2">Live position</h2>
				<p class="mb-2">
					<strong>#numberFormat(aisPosition.lat, "0.000000")#, #numberFormat(aisPosition.lon, "0.000000")#</strong>
					<cfif structKeyExists(aisPosition, "reported")>
						&middot; AIS reported #encodeForHTML(aisPosition.reported)#
					</cfif>
				</p>
				<ul class="list-unstyled mb-2">
					<li>MMSI: #encodeForHTML(shipMmsi)# &middot; IMO: #encodeForHTML(shipImo)#</li>
					<cfif structKeyExists(aisPosition, "summary")>
						<li>#encodeForHTML(aisPosition.summary)#</li>
					</cfif>
					<cfif structKeyExists(aisPosition, "destination")>
						<li>Destination: #encodeForHTML(aisPosition.destination)#</li>
					</cfif>
				</ul>
				<p class="mb-0">
					<a href="#encodeForHTMLAttribute(aisPosition.page_url)#" target="_blank" rel="noopener">CruiseMapper ship page</a>
					&middot;
					<a href="https://www.openstreetmap.org/?mlat=#numberFormat(aisPosition.lat, '0.000000')#&amp;mlon=#numberFormat(aisPosition.lon, '0.000000')###map=6/#numberFormat(aisPosition.lat, '0.000000')#/#numberFormat(aisPosition.lon, '0.000000')#" target="_blank" rel="noopener">
						Open map
					</a>
				</p>
				<small class="text-muted d-block mt-2">Position data from <a href="https://www.cruisemapper.com/" target="_blank" rel="noopener">CruiseMapper</a>.</small>
			</div>
		</cfif>

		<cfif arrayLen(cmItinerary)>
			<div class="mb-4">
				<h2 class="h5">Current cruise</h2>
				<cfif len(cmCruiseTitle)>
					<p>
						#encodeForHTML(cmCruiseTitle)#
						<cfif structKeyExists(aisPosition, "cruise_from")>
							&middot; #encodeForHTML(aisPosition.cruise_from)#
							to #encodeForHTML(aisPosition.cruise_to)#
						</cfif>
					</p>
				</cfif>
				<table class="table table-sm table-striped">
					<thead>
						<tr>
							<th>Date</th>
							<th>Port / activity</th>
						</tr>
					</thead>
					<tbody>
						<cfloop array="#cmItinerary#" index="stop">
							<tr>
								<td>#encodeForHTML(stop.date)#</td>
								<td>#encodeForHTML(stop.port)#</td>
							</tr>
						</cfloop>
					</tbody>
				</table>
			</div>
		</cfif>
	</section>
</div>
<cfinclude template="/Inc/footer6.cfm">
</cfoutput>
