var map = null
var countryFeatures = {}
var selectedCountries = {}
var countryAliases = {}
var requestSeq = 0

function defaultStyle() {
	return {
		fillColor: '#ced4da',
		fillOpacity: 0.25,
		strokeColor: '#6c757d',
		strokeOpacity: 0.7,
		strokeWeight: 1,
		zIndex: 1
	}
}

function selectedStyle() {
	return {
		fillColor: '#0d6efd',
		fillOpacity: 0.55,
		strokeColor: '#0d6efd',
		strokeOpacity: 1,
		strokeWeight: 2,
		zIndex: 2
	}
}

function readCountryAliases() {
	var raw = $('#country-aliases').text()
	if (!raw) {
		return {}
	}
	try {
		return JSON.parse(raw)
	} catch (err) {
		return {}
	}
}

function mapCountryName(ansname) {
	var name = String(ansname || '').trim()
	if (!name) {
		return ''
	}
	if (countryAliases[name]) {
		name = countryAliases[name]
	}
	if (countryFeatures[name]) {
		return name
	}

	var matched = ''
	$.each(countryFeatures, each_feature_name)
	return matched || name

	function each_feature_name(key, feature) {
		if (matched) {
			return
		}
		if (feature.getProperty('name') === name || feature.getProperty('geo_name') === name) {
			matched = key
		}
	}
}

function initMap() {
	countryAliases = readCountryAliases()
	map = new google.maps.Map($('#map')[0], {
		center: { lat: 20, lng: 0 },
		zoom: 2,
		minZoom: 2,
		gestureHandling: 'greedy',
		mapTypeControl: true,
		streetViewControl: false,
		fullscreenControl: true
	})

	map.data.setStyle(feature_style)
	$.getJSON('countries-map.cfm')
		.done(geojson_done)
		.fail(geojson_fail)
}

function feature_style(feature) {
	var name = feature.getProperty('name')
	if (name && selectedCountries[name]) {
		var style = selectedStyle()
		if (selectedCountries[name].sitename) {
			style.cursor = 'pointer'
		}
		return style
	}
	return defaultStyle()
}

function geojson_fail(xhr, status, error) {
	caught('countries-map.cfm')({
		status: xhr && xhr.status,
		message: error || status || 'Request failed'
	})
}

function geojson_done(geojson) {
	var features = map.data.addGeoJson(geojson)
	$.each(features, each_feature)

	map.data.addListener('click', country_click)

	$('input[name=spiceid]').on('change', spice_change)

	var first = $('input[name=spiceid]').first()
	if (first.length) {
		first.prop('checked', true).trigger('change')
	}
}

function country_click(event) {
	var name = event.feature.getProperty('name')
	var item = name && selectedCountries[name]
	var url = item && String(item.sitename || '').trim()
	if (!url) {
		return
	}
	window.open(url, '_blank', 'noopener,noreferrer')
}

function each_feature(index, feature) {
	var name = feature.getProperty('name')
	if (!name) {
		return
	}
	countryFeatures[name] = feature
}

function spice_change() {
	var spiceid = String($(this).val() || '').trim()
	if (!spiceid) {
		return
	}
	$(this).closest('label')
		.removeClass('btn-outline')
		.addClass('btn-subtle')
	loadSpiceCountries(spiceid)
	merge_spice(spiceid)
}

function merge_spice(spiceid) {
	var url = 'Poll/merge_spice.cfm'
	var form = {}
	form.body = new URLSearchParams()
	form.body.set('id', app.id)
	form.body.set('actid', app.actid)
	form.body.set('spiceid', spiceid)
	fetch(url, form)
		.then(text_done)
		.then(show_earned)
		.catch(caught(url))
}

function show_earned(response) {
	var pct = +response
	var bar = $('.progress-bar')
	if (isNaN(pct) || !bar.length) {
		return
	}
	bar.css('width', Math.min(100, pct) + '%')
		.attr('aria-valuenow', pct)
		.text(pct + '%')
	if (pct >= 100) {
		bar.addClass('bg-success progress-bar-striped progress-bar-animated fw-bold')
	}
}

function loadSpiceCountries(spiceid) {
	var seq = ++requestSeq
	$.getJSON('ans.cfm', { spiceid: spiceid })
		.done(ans_done)
		.fail(ans_fail)

	function ans_done(rows) {
		if (seq !== requestSeq) {
			return
		}
		highlightCountries(rows || [])
	}

	function ans_fail(xhr, status, error) {
		if (seq !== requestSeq) {
			return
		}
		caught('ans.cfm')({
			status: xhr && xhr.status,
			message: error || status || 'Request failed'
		})
	}
}

function highlightCountries(rows) {
	selectedCountries = {}
	var matched = []

	$.each(rows, each_row)
	map.data.setStyle(feature_style)
	fitSelectedCountries(matched)

	function each_row(index, row) {
		var countryname = String(row.countryname || row.COUNTRYNAME || '').trim()
		var sitename = String(row.sitename || row.SITENAME || '').trim()
		var geoName = mapCountryName(countryname)
		if (!geoName || !countryFeatures[geoName]) {
			return
		}
		var item = {
			countryname: countryname,
			sitename: sitename,
			geoName: geoName
		}
		selectedCountries[geoName] = item
		matched.push(item)
	}
}

function featureFocusBounds(feature) {
	var geometry = feature.getGeometry()
	var best = null
	var bestScore = -1

	if (geometry.getType() === 'MultiPolygon') {
		$.each(geometry.getArray(), each_polygon)
	} else if (geometry.getType() === 'Polygon') {
		scorePolygon(geometry)
	}

	if (best) {
		return best
	}

	var fallback = new google.maps.LatLngBounds()
	geometry.forEachLatLng(extend_fallback)
	return fallback

	function each_polygon(index, polygon) {
		scorePolygon(polygon)
	}

	function scorePolygon(polygon) {
		var ring = polygon.getAt(0)
		if (!ring) {
			return
		}
		var bounds = new google.maps.LatLngBounds()
		$.each(ring.getArray(), extend_ring)
		var sw = bounds.getSouthWest()
		var ne = bounds.getNorthEast()
		if (ne.lng() < sw.lng()) {
			return
		}
		var score = (ne.lat() - sw.lat()) * (ne.lng() - sw.lng())
		if (score > bestScore) {
			bestScore = score
			best = bounds
		}

		function extend_ring(index, latLng) {
			bounds.extend(latLng)
		}
	}

	function extend_fallback(latLng) {
		fallback.extend(latLng)
	}
}

function fitSelectedCountries(matched) {
	if (!matched.length) {
		map.setCenter({ lat: 20, lng: 0 })
		map.setZoom(3)
		return
	}

	if (matched.length === 1) {
		var one = countryFeatures[matched[0].geoName]
		if (!one) {
			map.setCenter({ lat: 20, lng: 0 })
			map.setZoom(3)
			return
		}
		map.setCenter(featureFocusBounds(one).getCenter())
		map.setZoom(3)
		return
	}

	var bounds = new google.maps.LatLngBounds()
	$.each(matched, each_matched)
	map.setCenter(bounds.getCenter())
	map.setZoom(3)

	function each_matched(index, item) {
		var feature = countryFeatures[item.geoName]
		if (!feature) {
			return
		}
		var part = featureFocusBounds(feature)
		bounds.extend(part.getSouthWest())
		bounds.extend(part.getNorthEast())
	}
}

function googleMapsError() {
	$('#map').text('Google Maps could not be loaded. Check your API key.')
}

if (typeof googleMapsLoaded !== 'undefined' && googleMapsLoaded) {
	initMap()
}
