var video = document.getElementById("courseVideo")
var videoDuration = document.getElementById("videoDuration")
var videoSeek = document.getElementById("videoSeek")
var videoPlayOverlay = document.getElementById("videoPlayOverlay")
var furthest = 0
var lastSent = +($(".progress-bar").attr("aria-valuenow") || 0)
var syncingScroll = false
var userSeeking = false

function formatTime(seconds) {
	var total = Math.floor(seconds)
	var minutes = Math.floor(total / 60)
	var secs = total % 60
	return minutes + ":" + (secs < 10 ? "0" : "") + secs
}

function showDuration() {
	if (!video.duration || !isFinite(video.duration)) return
	videoDuration.textContent = formatTime(video.currentTime) + " / " + formatTime(video.duration)
}

function seekRange() {
	return Math.max(0, videoSeek.scrollWidth - videoSeek.clientWidth)
}

function syncSeekBar() {
	if (!videoSeek.classList.contains("is-ready") || userSeeking) return
	if (!video.duration || !isFinite(video.duration)) return
	var range = seekRange()
	if (!range) return
	syncingScroll = true
	videoSeek.scrollLeft = (video.currentTime / video.duration) * range
	requestAnimationFrame(function () {
		syncingScroll = false
	})
}

function showSeekBar() {
	if (lastSent < 100) return
	videoSeek.classList.add("is-ready")
	syncSeekBar()
}

function pauseVideo() {
	if (!video.paused) {
		video.pause()
	}
}

function syncPlayOverlay() {
	if (!videoPlayOverlay) return
	videoPlayOverlay.hidden = !video.paused || video.ended
}

function focusIsOnPlayer(node) {
	var player = video.closest(".video-watch") || video.closest(".video-player")
	return !!(node && player && player.contains(node))
}

function pauseIfFocusLeft(event) {
	if (focusIsOnPlayer(event && event.relatedTarget)) {
		return
	}
	pauseVideo()
}

video.addEventListener("click", function () {
	video.focus()
	if (video.paused) {
		video.play()
	} else {
		video.pause()
	}
})
if (videoPlayOverlay) {
	videoPlayOverlay.addEventListener("click", function () {
		video.focus()
		video.play()
	})
}
video.addEventListener("play", syncPlayOverlay)
video.addEventListener("pause", syncPlayOverlay)
video.addEventListener("ended", syncPlayOverlay)
video.addEventListener("focusout", pauseIfFocusLeft)
document.addEventListener("focusin", function (event) {
	if (!focusIsOnPlayer(event.target)) {
		pauseVideo()
	}
})
document.addEventListener("pointerdown", function (event) {
	if (!focusIsOnPlayer(event.target)) {
		pauseVideo()
	}
})
window.addEventListener("blur", pauseVideo)
document.addEventListener("visibilitychange", function () {
	if (document.hidden) {
		pauseVideo()
	}
})

videoSeek.addEventListener("pointerdown", function () {
	userSeeking = true
})
videoSeek.addEventListener("wheel", function () {
	userSeeking = true
	clearTimeout(videoSeek.wheelTimer)
	videoSeek.wheelTimer = setTimeout(function () {
		userSeeking = false
		syncSeekBar()
	}, 150)
})
window.addEventListener("pointerup", function () {
	if (!userSeeking) return
	userSeeking = false
	syncSeekBar()
})
videoSeek.addEventListener("scroll", function () {
	if (syncingScroll || !userSeeking || !video.duration || !isFinite(video.duration)) return
	var range = seekRange()
	if (!range) return
	var target = (videoSeek.scrollLeft / range) * video.duration
	if (Math.abs(target - video.currentTime) < 0.05) return
	video.currentTime = target
	showDuration()
})

function watchedPct() {
	if (!video.duration || !isFinite(video.duration)) return lastSent
	if (video.ended) return 100
	return Math.min(100, Math.floor(100 * furthest / video.duration))
}

function show_earned(response) {
	var pct = +response
	var bar = $(".progress-bar")
	if (isNaN(pct) || !bar.length) return
	if (pct < (+bar.attr("aria-valuenow") || 0)) return
	bar.css("width", Math.min(100, pct) + "%")
		.attr("aria-valuenow", pct)
		.text(pct ? pct + "%" : "")
	if (pct >= 100) {
		bar.removeClass("bg-primary").addClass("bg-success fw-bold")
	}
}

function merge_act(earned) {
	if (!app.id || !app.actid) return
	var url = "../Grade/merge_act.cfm"
	var form = {}
	form.body = new URLSearchParams()
	form.body.set("id", app.id)
	form.body.set("actid", app.actid)
	form.body.set("earned", earned)
	return fetch(url, form)
		.then(text_done)
		.then(show_earned)
		.catch(caught(url))
}

function goQuestion() {
	if (!app.id || !app.actid) return
	location.href = "question.cfm?id=" + encodeURIComponent(app.id) + "&actid=" + app.actid
}

function onEnded() {
	onWatch()
	var saved = merge_act(100)
	if (saved && saved.then) {
		saved.then(goQuestion)
	} else {
		goQuestion()
	}
}

function onWatch() {
	if (video.currentTime > furthest) {
		furthest = video.currentTime
	}
	showDuration()
	syncSeekBar()
	var pct = watchedPct()
	show_earned(pct)
	if (pct > lastSent) {
		lastSent = pct
		merge_act(pct)
	}
	if (lastSent >= 100) {
		showSeekBar()
	}
}

function resumeWatch() {
	if (!video.duration || !isFinite(video.duration)) {
		showDuration()
		return
	}
	if (lastSent >= 100) {
		video.currentTime = 0
		furthest = video.duration
		showSeekBar()
		showDuration()
		return
	}
	if (lastSent <= 0) {
		showDuration()
		return
	}
	var target = video.duration * Math.min(100, lastSent) / 100
	video.currentTime = target
	furthest = target
	showDuration()
}

function startVideo() {
	resumeWatch()
	pauseVideo()
	syncPlayOverlay()
}

video.addEventListener("timeupdate", onWatch)
video.addEventListener("ended", onEnded)
if (video.readyState >= 1) {
	startVideo()
} else {
	video.addEventListener("loadedmetadata", startVideo)
}
