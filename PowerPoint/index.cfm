<!---
	Reads slides.md (exported from NP Excel M01_PPT.pptx) and shows one slide at a time.
	Usage: slides.cfm?page=1
	Works on Adobe ColdFusion 2025 and Lucee (no engine-specific features).
--->
<cfparam name="url.page" default="1">
<cfparam name="url.module" default="1">

<cfscript>
	hash = chr(35); // a literal ## inside a CFML string would start an expression
	// ---- Read and split the markdown into slides ----
	module = (isNumeric(url.module) AND url.module GTE 1 AND url.module LTE 12) ? int(url.module) : 1; // Only 1-12 exist; anything else falls back to 1
	// The activity's group name decides which course folder holds the decks
	param form.actid = 0;
	deckGroup = queryExecute("
		SELECT grp.grpname
		FROM act
		JOIN grp ON grp.grpid = act.act_grp
		WHERE act.actid = :actid
	", {
		actid: { value: val(form.actid), cfsqltype: "cf_sql_integer" }
	});
	if (deckGroup.recordCount AND findNoCase("Access", deckGroup.grpname)) {
		deckDir = "Access/NPAccess2019_M" & numberFormat(module, "00") & "_PPT-CE_export/"; // folder holding slides.md and images/
	} else {
		deckDir = "Excel/NP Excel M" & numberFormat(module, "00") & "_PPT_export/"; // Excel, and the fallback when the group name says neither
	}
	mdPath = expandPath(deckDir & "slides.md");
	md = fileRead(mdPath, "utf-8");
	md = replace(md, chr(13) & chr(10), chr(10), "all");
	md = replace(md, chr(10) & "---" & chr(10), chr(1), "all");
	chunks = listToArray(md, chr(1), false);
	// chunks[1] is the deck title; the slides follow it
	slides = [];
	for (i = 2; i <= arrayLen(chunks); i++) {
		arrayAppend(slides, chunks[i]);
	}
	totalSlides = arrayLen(slides);

	// ---- Which page? ----
	page = isNumeric(url.page) ? int(url.page) : 1;
	if (page < 1) page = 1;
	if (page > totalSlides) page = totalSlides;

	// ---- Viewing a slide counts as done: record it before header6.cfm draws the progress bar ----
	// One q row per slide (qsort = slide number), so every slide counts toward the grade
	if (val(form.actid)) {
		have = queryExecute("
			SELECT qsort
			FROM q
			WHERE q_act = :actid
		", {
			actid: { value: val(form.actid), cfsqltype: "cf_sql_integer" }
		});
		haveSorts = valueList(have.qsort);
		for (s = 1; s <= totalSlides; s++) {
			if (listFind(haveSorts, s)) {
				continue;
			}
			slideTitle = "Slide " & s;
			slideLines = listToArray(slides[s], chr(10), false);
			for (slideLine in slideLines) {
				if (left(trim(slideLine), 3) EQ hash & hash & " ") {
					slideTitle = mid(trim(slideLine), 4, len(trim(slideLine)));
					break;
				}
			}
			queryExecute("
				INSERT INTO q(q_act, qname, qsort)
				SELECT :actid, :qname, :qsort
				WHERE NOT EXISTS (SELECT 1 FROM q WHERE q_act = :actid AND qsort = :qsort)
			", {
				actid: { value: val(form.actid), cfsqltype: "cf_sql_integer" },
				qname: { value: slideTitle, cfsqltype: "cf_sql_nvarchar" },
				qsort: { value: s, cfsqltype: "cf_sql_integer" }
			});
		}
	}
	// The question for this slide
	q = queryExecute("
		SELECT qid
		FROM q
		WHERE q_act = :actid
		AND qsort = :page
	", {
		actid: { value: val(form.actid), cfsqltype: "cf_sql_integer" },
		page: { value: page, cfsqltype: "cf_sql_integer" }
	});
	if (q.recordCount) {
		new dbo.proc().usr("poll.merge_q_all", q.qid); // Safe to repeat: it only adds the poll row once
	}
	if (structKeyExists(form, "finish")) {
		location(request.home & "?id=" & request.usr.id, false);
	}

	// ---- The furthest slide this student has read, so the sidebar can scroll to it ----
	// (Asked after the merge above, so the slide on screen counts too)
	lastRead = queryExecute("
		SELECT MAX(q.qsort) AS lastPage
		FROM poll
		JOIN grade ON grade.gradeid = poll.poll_grade
		JOIN usr ON usr.usrid = grade.grade_usr
		JOIN q ON q.qid = poll.poll_q
		WHERE usr.id = :id
		AND q.q_act = :actid
	", {
		id: { value: request.usr.id, cfsqltype: "cf_sql_varchar" },
		actid: { value: val(form.actid), cfsqltype: "cf_sql_integer" }
	});
	lastPage = val(lastRead.lastPage);

	// ---- Seconds spent on each slide, for the sidebar ----
	// A slide's time is the next slide's polldate minus its own. polldate is set when a slide is first
	// viewed, so the slide with no later slide (the newest one) has no time yet. -1 means unknown.
	timing = queryExecute("
		SELECT q.qsort,
			CASE WHEN p.poll_q IS NULL THEN 0 ELSE 1 END AS viewed,
			ISNULL(DATEDIFF(second, p.polldate, LEAD(p.polldate) OVER (ORDER BY q.qsort)), -1) AS seconds
		FROM q
		LEFT JOIN (
			SELECT poll.poll_q, poll.polldate
			FROM poll
			JOIN grade ON grade.gradeid = poll.poll_grade
			JOIN usr ON usr.usrid = grade.grade_usr
			WHERE usr.id = :id
		) p ON p.poll_q = q.qid
		WHERE q.q_act = :actid
		ORDER BY q.qsort
	", {
		id: { value: request.usr.id, cfsqltype: "cf_sql_varchar" },
		actid: { value: val(form.actid), cfsqltype: "cf_sql_integer" }
	});
	totalSeconds = 0;
	for (row in timing) {
		if (row.seconds GTE 0) {
			totalSeconds += row.seconds;
		}
	}

	// ---- Rushed the previous slide? Then hold the Next button back ----
	rushSeconds = 10; // Previous slide read for less than this counts as rushed
	holdSeconds = 7; // How long the Next button stays hidden
	minSeconds = 7; // Sidebar times below this show in red
	holdNext = false;
	if (page GT 1) {
		for (row in timing) {
			if (row.qsort EQ page - 1 AND row.seconds GTE 0 AND row.seconds LT rushSeconds) {
				holdNext = true;
			}
		}
	}

	// ---- Turn this slide's markdown into HTML ----
	lines = listToArray(slides[page], chr(10), true);
	title = "";
	body = "";
	notes = "";
	inList = false;
	inTable = false;
	tableRow = 0;
	inNotes = false;

	for (n = 1; n <= arrayLen(lines); n++) {
		raw = lines[n];
		t = trim(raw);

		// close open blocks when the line type changes
		if (inList AND left(t, 2) NEQ "- ") {
			body &= "</ul>";
			inList = false;
		}
		if (inTable AND left(t, 1) NEQ "|") {
			body &= "</tbody></table>";
			inTable = false;
		}

		if (NOT len(t)) {
			continue;
		}
		if (left(t, 8) EQ hash & " Slide ") {
			continue;
		}

		if (left(t, 3) EQ hash & hash & " ") {
			title = encodeForHTML(mid(t, 4, len(t))); // Goes in the card header
		} else if (t EQ "**Speaker notes:**") {
			inNotes = true;
		} else if (inNotes AND left(t, 1) EQ ">") {
			notes &= "<p>" & encodeForHTML(trim(mid(t, 2, len(t)))) & "</p>";
		} else if (left(t, 2) EQ "![") {
			close = find("](", t);
			alt = mid(t, 3, close - 3);
			src = mid(t, close + 2, len(t) - close - 2);
			body &= '<figure><img src="' & encodeForHTMLAttribute(deckDir & src) & '" alt="' & encodeForHTMLAttribute(alt) & '"></figure>';
		} else if (left(t, 1) EQ "|") {
			if (find("---|", t)) {
				continue; // separator row
			}
			inner = replace(t, "\|", chr(2), "all");
			inner = mid(inner, 2, len(inner) - 2);
			cells = listToArray(inner, "|", true);
			if (NOT inTable) {
				body &= '<table><tbody>';
				inTable = true;
				tableRow = 0;
			}
			tableRow++;
			cellTag = (tableRow EQ 1) ? "th" : "td";
			body &= "<tr>";
			for (c = 1; c <= arrayLen(cells); c++) {
				body &= "<" & cellTag & ">" & encodeForHTML(replace(trim(cells[c]), chr(2), "|", "all")) & "</" & cellTag & ">";
			}
			body &= "</tr>";
		} else if (left(t, 2) EQ "- ") {
			if (NOT inList) {
				body &= "<ul>";
				inList = true;
			}
			indent = len(raw) - len(ltrim(raw));
			body &= '<li style="margin-left:' & (int(indent / 2) * 1.5) & 'em">' & encodeForHTML(mid(t, 3, len(t))) & "</li>";
		} else {
			body &= "<p>" & encodeForHTML(t) & "</p>";
		}
	}
	if (inList) body &= "</ul>";
	if (inTable) body &= "</tbody></table>";
	request.title = "Slide " & page & " of " & totalSlides; // header6.cfm replaces this with the activity name when actid is passed
</cfscript>
<cfcontent type="text/html; charset=utf-8"><cfinclude template="/Inc/header6.cfm"><cfoutput>
	<style>
		.slide-layout { display: grid; grid-template-columns: minmax(0, 60rem) 14rem; gap: 1rem; justify-content: center; align-items: start; }
		@media (max-width: 991px) { .slide-layout { grid-template-columns: minmax(0, 1fr); } }
		.slide-card { max-width: 60rem; width: 100%; } /* Comfortable reading width */
		.timing-body { max-height: 75vh; overflow-y: auto; padding: 0; position: relative; }
		.timing-body table { width: 100%; margin: 0; font-size: .9rem; }
		.timing-body th, .timing-body td { border-width: 0 0 1px; padding: .25rem .6rem; }
		.timing-body td:last-child, .timing-body th:last-child { text-align: right; }
		.timing-body thead th { position: sticky; top: 0; background: ##f1f3f5; }
		.timing-body tfoot th, .timing-body tfoot td { position: sticky; bottom: 0; background: ##f1f3f5; font-weight: bold; border-width: 1px 0 0; }
		.timing-body tr.current td { font-weight: bold; background: ##e8f3ec; }
		figure { margin: 1rem 0; }
		img { max-width: 100%; max-height: 70vh; height: auto; border: 1px solid ##ccc; }
		table { border-collapse: collapse; margin: 1rem 0; }
		th, td { border: 1px solid ##ccc; padding: .3rem .6rem; text-align: left; }
		details { margin-top: 1.5rem; color: ##444; }
		.slide-nav a, .slide-nav span { display: inline-block; padding: .5rem 1.25rem; border-radius: .3rem; text-decoration: none; background: ##217346; color: ##fff; }
		.slide-nav span { background: ##aaa; }
		.slide-nav a.next { transition: opacity 1s ease-in; }
		.slide-nav a.waiting { opacity: 0; pointer-events: none; } /* Next is held back */
		.slide-nav a.prev { background: ##fff; color: ##217346; border: 1px solid ##217346; }
	</style>
<div class="slide-layout">
<div class="card slide-card">
	<div class="card-header">
		<h5 class="mb-0">#title#</h5>
	</div>
	<div class="card-body">
	#body#
	<cfif len(notes)>
		<details><summary>Speaker notes</summary>#notes#</details>
	</cfif>
	</div>
	<div class="card-footer slide-nav">
		<cfif page GT 1>
			<a class="prev" href="?module=#module#&amp;id=#encodeForURL(request.usr.id)#&amp;actid=#val(form.actid)#&amp;page=#page - 1#" title="Go to slide #page - 1# of #totalSlides#">&laquo; Prev</a>
		<cfelse>
			<span>&laquo; Prev</span>
		</cfif>
		<cfif page LT totalSlides>
			<a class="next float-end<cfif holdNext> waiting</cfif>"<cfif holdNext> aria-disabled="true" tabindex="-1"</cfif> href="?module=#module#&amp;id=#encodeForURL(request.usr.id)#&amp;actid=#val(form.actid)#&amp;page=#page + 1#" title="Go to slide #page + 1# of #totalSlides#" aria-label="Next slide (#page# of #totalSlides#)">#page# of #totalSlides# <i class="bi bi-chevron-double-right" aria-hidden="true"></i></a>
		<cfelseif q.recordCount>
			<a class="next float-end<cfif holdNext> waiting</cfif>"<cfif holdNext> aria-disabled="true" tabindex="-1"</cfif> href="?module=#module#&amp;id=#encodeForURL(request.usr.id)#&amp;actid=#val(form.actid)#&amp;page=#page#&amp;finish=1">#page# of #totalSlides# &middot; Finish</a>
		<cfelse>
			<span class="float-end">#page# of #totalSlides# <i class="bi bi-chevron-double-right" aria-hidden="true"></i></span>
		</cfif>
	</div>
</div>
<cfif holdNext>
		<noscript><style>.slide-nav a.waiting { opacity: 1; pointer-events: auto; }</style></noscript><!--- Without JavaScript nothing could ever re-enable it --->
	<script>
		// Previous slide was rushed: the Next button stays invisible and disabled for #holdSeconds# seconds, then fades in
		setTimeout(function () {
			document.querySelectorAll(".slide-nav a.waiting").forEach(function (a) { // Next
				a.classList.remove("waiting");
				a.removeAttribute("aria-disabled");
				a.removeAttribute("tabindex");
			});
		}, #holdSeconds# * 1000);
	</script>
</cfif>
<cfif timing.recordCount>
	<aside class="card" aria-label="Seconds per slide">
		<div class="card-header">
			<h5 class="mb-0">Time per slide</h5>
		</div>
		<div class="card-body timing-body">
			<table>
				<thead>
					<tr><th>Slide</th><th>Seconds</th></tr>
				</thead>
				<tbody>
					<cfloop query="timing">
						<tr<cfif timing.qsort EQ page> class="current"</cfif><cfif timing.qsort EQ lastPage> id="lastRead"</cfif>>
							<td><cfif timing.viewed><a href="?module=#module#&amp;id=#encodeForURL(request.usr.id)#&amp;actid=#val(form.actid)#&amp;page=#timing.qsort#" title="Go to slide #timing.qsort# of #totalSlides#">#timing.qsort#</a><cfelse>#timing.qsort#</cfif></td>
							<td<cfif timing.seconds GTE 0 AND timing.seconds LT minSeconds> class="fg-danger"</cfif>><cfif timing.seconds GTE 0>#timing.seconds#</cfif></td>
						</tr>
					</cfloop>
				</tbody>
				<tfoot>
					<tr><th>Total</th><td title="#totalSeconds# seconds">#int(totalSeconds / 60)#:#numberFormat(totalSeconds MOD 60, "00")#</td></tr>
				</tfoot>
			</table>
		</div>
	</aside>
	<script>
		// Scroll the sidebar (not the page) so the last slide read is centered
		// Waits for load because the site wraps tables in a .table-responsive div, which is what actually scrolls
		window.addEventListener("load", function () {
			var row = document.getElementById("lastRead");
			if (!row) return;
			var box = row.parentElement;
			while (box && !(box.scrollHeight > box.clientHeight && /(auto|scroll)/.test(getComputedStyle(box).overflowY))) {
				box = box.parentElement; // Nearest ancestor that scrolls vertically
			}
			if (!box || box === document.body || box === document.documentElement) return;
			var offset = row.getBoundingClientRect().top - box.getBoundingClientRect().top;
			box.scrollTop += offset - (box.clientHeight - row.offsetHeight) / 2;
		});
	</script>
</cfif>
</div>
<cfinclude template="/Inc/footer6.cfm">
</cfoutput>
