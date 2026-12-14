var mappedAirports = []
var mapCenter = { lat: 35.7411, lng: -81.3895 }
var mapMarkers = []
var mapInfo
var mapRef
var wikiPhotoCache = {}
var activeInfoKey = ""

function readJson(id, fallback) {
	var el = document.getElementById(id)
	if (!el) return fallback
	var text = String(el.textContent || "").trim()
	if (text.indexOf("//") === 0) text = text.slice(2).trim()
	try {
		return JSON.parse(text)
	} catch (err) {
		return fallback
	}
}

function airportField(airport, key) {
	var upper = key.toUpperCase()
	if (airport[key] != null) return airport[key]
	if (airport[upper] != null) return airport[upper]
	return ""
}

function escapeHtml(text) {
	return String(text || "")
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
}

function displayAirportName(name) {
	return String(name || "")
		.replace(/\bairports?\b/gi, "")
		.replace(/\s{2,}/g, " ")
		.replace(/\s+,/g, ",")
		.trim()
}

function wikipediaImageApiUrl(wikiUrl) {
	try {
		var u = new URL(wikiUrl)
		if (!/\.wikipedia\.org$/i.test(u.hostname)) return ""
		var match = u.pathname.match(/\/wiki\/(.+)$/)
		if (!match) return ""
		var title = decodeURIComponent(match[1])
		return u.origin + "/w/api.php?action=query&titles=" + encodeURIComponent(title)
			+ "&redirects=1&prop=pageimages&format=json&pithumbsize=400&origin=*"
	} catch (err) {
		return ""
	}
}

function buildAirportInfoHtml(opts) {
	var header = opts.wikipedia
		? '<a href="' + escapeHtml(opts.wikipedia) + '" target="_blank" rel="noopener"><strong>' + escapeHtml(opts.name) + "</strong></a>"
		: "<strong>" + escapeHtml(opts.name) + "</strong>"
	var details = []
	if (opts.typeLabel) details.push(escapeHtml(opts.typeLabel))
	if (opts.codes) details.push(escapeHtml(opts.codes))
	if (opts.place) details.push(escapeHtml(opts.place))
	var photo = opts.photo
		? '<img class="airport-info-photo" src="' + escapeHtml(opts.photo) + '" alt="">'
		: ""
	var body = details.length ? "<br>" + details.join("<br>") : ""
	return '<div class="airport-info">' + header + photo + body + "</div>"
}

function openAirportInfo(marker, opts) {
	activeInfoKey = opts.key
	var cachedPhoto = opts.wikipedia ? wikiPhotoCache[opts.wikipedia] : ""
	mapInfo.setContent(buildAirportInfoHtml({
		name: opts.name,
		wikipedia: opts.wikipedia,
		typeLabel: opts.typeLabel,
		codes: opts.codes,
		place: opts.place,
		photo: cachedPhoto || ""
	}))
	mapInfo.open({ map: mapRef, anchor: marker })

	if (!opts.wikipedia || cachedPhoto || cachedPhoto === null) return

	var apiUrl = wikipediaImageApiUrl(opts.wikipedia)
	if (!apiUrl) {
		wikiPhotoCache[opts.wikipedia] = null
		return
	}

	fetch(apiUrl)
		.then(function (res) { return res.ok ? res.json() : null })
		.then(function (data) {
			var pages = data && data.query && data.query.pages ? data.query.pages : {}
			var page = null
			for (var id in pages) {
				if (Object.prototype.hasOwnProperty.call(pages, id)) {
					page = pages[id]
					break
				}
			}
			var photo = page && page.thumbnail && page.thumbnail.source ? page.thumbnail.source : null
			wikiPhotoCache[opts.wikipedia] = photo
			if (activeInfoKey !== opts.key || !photo) return
			mapInfo.setContent(buildAirportInfoHtml({
				name: opts.name,
				wikipedia: opts.wikipedia,
				typeLabel: opts.typeLabel,
				codes: opts.codes,
				place: opts.place,
				photo: photo
			}))
		})
		.catch(function () {
			wikiPhotoCache[opts.wikipedia] = null
		})
}

function selectedTypes() {
	var types = []
	if (document.getElementById("chkLarge").checked) types.push(1)
	if (document.getElementById("chkMedium").checked) types.push(2)
	return types
}

function updateCount(visible) {
	var el = document.getElementById("airportCount")
	if (el) el.textContent = visible.toLocaleString("en-US")
}

function syncFilterButton(input) {
	var label = input.closest("label")
	if (!label) return
	label.classList.toggle("btn-solid", input.checked)
	label.classList.toggle("btn-outline", !input.checked)
}

function applyAirportFilter() {
	var large = document.getElementById("chkLarge")
	var medium = document.getElementById("chkMedium")
	syncFilterButton(large)
	syncFilterButton(medium)

	var types = selectedTypes()
	var visible = 0
	mapMarkers.forEach(function (item) {
		var show = types.indexOf(item.type) !== -1
		item.marker.setMap(show ? mapRef : null)
		if (show) visible++
	})
	updateCount(visible)
	if (mapInfo) mapInfo.close()
}

function initMap() {
	mappedAirports = readJson("mapped-airports", [])
	var center = readJson("map-center", mapCenter)
	mapCenter = {
		lat: Number(center.lat != null ? center.lat : center.LAT),
		lng: Number(center.lng != null ? center.lng : center.LNG)
	}

	mapRef = new google.maps.Map(document.getElementById("map"), {
		center: mapCenter,
		zoom: 6,
		mapTypeId: "terrain",
		streetViewControl: false,
		fullscreenControl: true,
		gestureHandling: "greedy"
	})

	mapInfo = new google.maps.InfoWindow({
		headerDisabled: true
	})
	mapRef.addListener("click", function () {
		activeInfoKey = ""
		mapInfo.close()
	})

	var list = Array.isArray(mappedAirports) ? mappedAirports : []
	var largeIcon = {
		url: "airport-marker.svg",
		scaledSize: new google.maps.Size(28, 28),
		anchor: new google.maps.Point(14, 14)
	}
	var mediumIcon = {
		url: "airport-marker-medium.svg",
		scaledSize: new google.maps.Size(24, 24),
		anchor: new google.maps.Point(12, 12)
	}

	list.forEach(function (airport) {
		var lat = Number(airportField(airport, "lat"))
		var lng = Number(airportField(airport, "lng"))
		if (!isFinite(lat) || !isFinite(lng)) return

		var type = Number(airportField(airport, "airportType") || airportField(airport, "AIRPORTTYPE"))
		var name = String(airportField(airport, "name") || "")
		var shortName = displayAirportName(name)
		var iata = String(airportField(airport, "iata") || "")
		var icao = String(airportField(airport, "icao") || "")
		var city = String(airportField(airport, "city") || "")
		var country = String(airportField(airport, "country") || "")
		var wikipedia = String(airportField(airport, "wikipedia") || "")
		var position = { lat: lat, lng: lng }
		var marker = new google.maps.Marker({
			position: position,
			map: mapRef,
			title: shortName || name,
			icon: type === 2 ? mediumIcon : largeIcon
		})

		marker.addListener("click", function () {
			var codes = []
			if (iata) codes.push(iata)
			if (icao) codes.push(icao)
			openAirportInfo(marker, {
				key: String(airportField(airport, "airportid") || name + "|" + lat + "|" + lng),
				name: shortName || name,
				wikipedia: wikipedia,
				typeLabel: type === 1 ? "Large" : type === 2 ? "Medium" : "",
				codes: codes.join(" / "),
				place: [city, country].filter(Boolean).join(", ")
			})
			merge_act()
		})

		mapMarkers.push({ type: type, marker: marker })
	})

	document.getElementById("chkLarge").addEventListener("change", applyAirportFilter)
	document.getElementById("chkMedium").addEventListener("change", applyAirportFilter)
	applyAirportFilter()
}

function merge_act() {
	if (!app.id || !app.actid) return
	var bar = $(".progress-bar")
	var earned = Math.min(100, (+bar.attr("aria-valuenow") || 0) + 1)
	var url = "../Grade/merge_act.cfm"
	var form = {}
	form.body = new URLSearchParams()
	form.body.set("id", app.id)
	form.body.set("actid", app.actid)
	form.body.set("earned", earned)
	fetch(url, form)
		.then(text_done)
		.then(show_earned)
		.catch(caught(url))
}

function show_earned(response) {
	var pct = +response
	var bar = $(".progress-bar")
	if (isNaN(pct) || !bar.length) return
	bar.css("width", Math.min(100, pct) + "%")
		.attr("aria-valuenow", pct)
		.text(pct + "%")
	if (pct >= 100) {
		bar.removeClass("bg-primary").addClass("bg-success fw-bold")
	}
}

function googleMapsError() {
	var map = document.getElementById("map")
	if (map) map.textContent = "Google Maps could not be loaded. Check your API key."
}

function loadGoogleMaps() {
	var key = readJson("google-maps-key", "")
	if (!key) {
		googleMapsError()
		return
	}
	var script = document.createElement("script")
	script.async = true
	script.src = "https://maps.googleapis.com/maps/api/js?key="
		+ encodeURIComponent(key)
		+ "&callback=initMap&loading=async"
	script.onerror = googleMapsError
	document.head.appendChild(script)
}

loadGoogleMaps()

