<cfscript>
request.title = "Video"
param form.actid = 0
videoSrc = ""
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
include "/Inc/header6.cfm"
</cfscript>

<cfoutput>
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
<cfinclude template="/Inc/footer6.cfm">
</cfoutput>
