<cfscript>
setting showdebugoutput = false;
param form.poi = "";

poi = trim(toString(form.poi));
result = {
	ok: false,
	error: "",
	title: "",
	url: "",
	cover: "",
	country: "",
	weatherHtml: "",
	localtime: ""
};

if (!len(poi) || !val(poi)) {
	result.error = "poi required";
	cfheader(name = "Content-Type", value = "application/json; charset=utf-8");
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

cfhttp(
	url = "https://www.cruisemapper.com/map/port.json?poi=" & urlEncodedFormat(poi),
	method = "get",
	result = "portHttp",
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

if (val(portHttp.statusCode) != 200 || !len(portHttp.fileContent)) {
	result.error = "CruiseMapper port detail failed (#portHttp.statusCode#)";
	cfheader(name = "Content-Type", value = "application/json; charset=utf-8");
	writeOutput(serializeJSON(result));
	abort;
}

try {
	detail = deserializeJSON(portHttp.fileContent);
} catch (any e) {
	result.error = "Could not parse port detail";
	cfheader(name = "Content-Type", value = "application/json; charset=utf-8");
	writeOutput(serializeJSON(result));
	abort;
}

if (structKeyExists(detail, "title") && !isNull(detail.title)) result.title = toString(detail.title);
if (structKeyExists(detail, "url") && !isNull(detail.url)) result.url = toString(detail.url);
if (structKeyExists(detail, "localtime") && !isNull(detail.localtime)) result.localtime = toString(detail.localtime);

if (structKeyExists(detail, "country") && isStruct(detail.country)) {
	if (structKeyExists(detail.country, "title") && !isNull(detail.country.title)) {
		result.country = toString(detail.country.title);
	} else if (structKeyExists(detail.country, "flag") && isStruct(detail.country.flag)
		&& structKeyExists(detail.country.flag, "name") && !isNull(detail.country.flag.name)) {
		result.country = toString(detail.country.flag.name);
	}
}

if (structKeyExists(detail, "weather") && isStruct(detail.weather)) {
	parts = [];
	if (structKeyExists(detail.weather, "temperature") && !isNull(detail.weather.temperature)) {
		arrayAppend(parts, toString(detail.weather.temperature));
	}
	if (structKeyExists(detail.weather, "wind") && !isNull(detail.weather.wind)) {
		arrayAppend(parts, toString(detail.weather.wind));
	}
	if (structKeyExists(detail.weather, "wave") && !isNull(detail.weather.wave)) {
		arrayAppend(parts, toString(detail.weather.wave));
	}
	weatherHtml = arrayToList(parts, "<div style='margin-top:6px;'></div>");
	// CruiseMapper weather markup uses root-relative image paths
	weatherHtml = replaceNoCase(weatherHtml, 'src="/', 'src="https://www.cruisemapper.com/', "all");
	result.weatherHtml = weatherHtml;
}

// CruiseMapper "cover" is a map tile — prefer a scenic Wikipedia photo instead
if (len(result.title)) {
	wikiQueries = [];
	arrayAppend(wikiQueries, "Port of " & result.title);
	if (len(result.country)) {
		arrayAppend(wikiQueries, result.title & ", " & result.country);
	}
	arrayAppend(wikiQueries, result.title);

	for (wq in wikiQueries) {
		if (len(result.cover)) break;
		wikiPath = replace(urlEncodedFormat(wq), "+", "%20", "all");
		cfhttp(
			url = "https://en.wikipedia.org/api/rest_v1/page/summary/" & wikiPath,
			method = "get",
			result = "wikiHttp",
			timeout = 12,
			useragent = "2027SpringCruiseMap/1.0 (educational; local map)"
		) {
			cfhttpparam(type = "header", name = "Accept", value = "application/json");
		}
		if (val(wikiHttp.statusCode) != 200 || !len(wikiHttp.fileContent)) continue;
		try {
			wiki = deserializeJSON(wikiHttp.fileContent);
		} catch (any e) {
			continue;
		}
		wikiType = structKeyExists(wiki, "type") ? toString(wiki.type) : "";
		if (wikiType == "disambiguation" || wikiType == "not_found") continue;

		imgUrl = "";
		if (structKeyExists(wiki, "originalimage") && isStruct(wiki.originalimage)
			&& structKeyExists(wiki.originalimage, "source") && !isNull(wiki.originalimage.source)) {
			imgUrl = toString(wiki.originalimage.source);
		} else if (structKeyExists(wiki, "thumbnail") && isStruct(wiki.thumbnail)
			&& structKeyExists(wiki.thumbnail, "source") && !isNull(wiki.thumbnail.source)) {
			imgUrl = toString(wiki.thumbnail.source);
		}
		if (!len(imgUrl)) continue;

		// Skip dull map/diagram/svg-style page images
		low = lCase(imgUrl);
		if (findNoCase(".svg", low) || findNoCase("map_of", low) || findNoCase("/map/", low)
			|| findNoCase("locator", low) || findNoCase("dimos_", low) || findNoCase("coat_of_arms", low)
			|| findNoCase("flag_of", low) || findNoCase("logo", low)) {
			continue;
		}

		if (find("?", imgUrl)) imgUrl = listFirst(imgUrl, "?");
		result.cover = imgUrl;
	}
}

result.ok = true;
cfheader(name = "Content-Type", value = "application/json; charset=utf-8");
writeOutput(serializeJSON(result));
abort;
</cfscript>
