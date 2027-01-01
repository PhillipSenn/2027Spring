<cfscript>
request.title = "Video"
param form.actid = 0;
videoSrc = ""
transcriptText = ""
transcriptLines = []

function sentenceEndAt(text, startAt) {
	var ch = mid(text, startAt, 1)
	var endAt = startAt
	var nextCh = ""
	var look = 0
	var afterQuote = ""
	if (!(ch EQ "." OR ch EQ "?" OR ch EQ "!")) {
		return 0
	}
	while (endAt LT len(text) AND mid(text, endAt + 1, 1) EQ ".") {
		endAt++
	}
	while (endAt LT len(text) AND (mid(text, endAt + 1, 1) EQ '"' OR mid(text, endAt + 1, 1) EQ "'")) {
		endAt++
	}
	if (endAt EQ len(text)) {
		return endAt
	}
	nextCh = mid(text, endAt + 1, 1)
	if (nextCh EQ " " OR nextCh EQ chr(10)) {
		look = endAt + 1
		while (look LTE len(text) AND (mid(text, look, 1) EQ " " OR mid(text, look, 1) EQ chr(10))) {
			look++
		}
		if (look LTE len(text) AND (mid(text, look, 1) EQ '"' OR mid(text, look, 1) EQ "'")) {
			afterQuote = (look LT len(text)) ? mid(text, look + 1, 1) : ""
			if (!len(afterQuote) OR afterQuote EQ " " OR afterQuote EQ chr(10)) {
				return look
			}
		}
		return endAt
	}
	return 0
}

function transcriptLinesFrom(raw) {
	var lines = []
	var text = trim(replace(raw & "", chr(13), "", "all"))
	var buf = ""
	var i = 0
	var ch = ""
	var endAt = 0
	if (!len(text)) {
		return lines
	}
	for (i = 1; i <= len(text); i++) {
		ch = mid(text, i, 1)
		if (ch EQ chr(10)) {
			if (len(trim(buf))) {
				arrayAppend(lines, trim(reReplace(buf, "\s+", " ", "all")))
			}
			buf = ""
			continue;
		}
		buf &= ch
		endAt = sentenceEndAt(text, i)
		if (endAt) {
			if (endAt GT i) {
				buf &= mid(text, i + 1, endAt - i)
			}
			arrayAppend(lines, trim(reReplace(buf, "\s+", " ", "all")))
			buf = ""
			i = endAt
		}
	}
	if (len(trim(buf))) {
		arrayAppend(lines, trim(reReplace(buf, "\s+", " ", "all")))
	}
	return lines
}

video = queryExecute("
	SELECT videoname
	FROM video
	WHERE video_act = :actid
", {
	actid: { value: val(form.actid), cfsqltype: "cf_sql_integer" }
})
if (video.recordCount && len(trim(video.videoname))) {
	videoSrc = trim(listFirst(replace(video.videoname, chr(13), "", "all"), chr(10)))
}
activity = queryExecute("
	SELECT actdesc
	FROM act
	WHERE actid = :actid
", {
	actid: { value: val(form.actid), cfsqltype: "cf_sql_integer" }
})
if (activity.recordCount && len(trim(activity.actdesc & ""))) {
	transcriptText = trim(activity.actdesc)
	transcriptLines = transcriptLinesFrom(transcriptText)
}
include "/Inc/header6.cfm"
</cfscript>

<cfoutput>
<div class="video-watch<cfif arrayLen(transcriptLines)> has-transcript</cfif>">
	<div class="card video-player">
		<div class="card-body">
			<cfif len(videoSrc)>
				<div class="video-stage">
					<video id="courseVideo" playsinline tabindex="0">
						<source src="#encodeForHTMLAttribute(videoSrc)#" type="video/mp4">
					</video>
					<button type="button" id="videoPlayOverlay" class="video-play-overlay" aria-label="Play">
						<span class="video-play-icon" aria-hidden="true"></span>
					</button>
				</div>
			<cfelse>
				<p>No video is configured for this activity.</p>
			</cfif>
		</div>
		<div class="card-footer">
			<div id="videoSeek" aria-label="Video position">
				<div class="video-seek-track"></div>
			</div>
			<div class="video-time-row">
				<span id="videoDuration" class="float-end" aria-live="polite"></span>
			</div>
		</div>
	</div>
	<cfif arrayLen(transcriptLines)>
		<aside class="video-transcript" aria-label="Transcript">
			<div class="card">
				<div class="card-header">Transcript</div>
				<div class="card-body video-transcript-body">
					<cfloop array="#transcriptLines#" index="line">
						<div class="video-transcript-line">#encodeForHTML(line)#</div>
					</cfloop>
				</div>
			</div>
		</aside>
	</cfif>
</div>
<cfinclude template="/Inc/footer6.cfm">
</cfoutput>
