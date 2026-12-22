<cfscript>
param form.actid = 0
request.progress.anim = true
if (structKeyExists(form, 'qid')) {
	new dbo.proc().usr('poll.merge_q_all', form.qid)
}
include '/Inc/header6.cfm'
q = queryExecute("
	SELECT TOP 1 q.qid, q.qname
	FROM q
	WHERE q.q_act = :actid
	AND NOT EXISTS (
		SELECT 1
		FROM poll
		JOIN grade ON grade.gradeid = poll.poll_grade
		JOIN usr ON usr.usrid = grade.grade_usr
		WHERE usr.id = :id
		AND poll.poll_q = q.qid
	)
	ORDER BY q.qid
", {
	actid: { value: form.actid, cfsqltype: 'cf_sql_integer' },
	id: { value: request.usr.id, cfsqltype: 'cf_sql_varchar' }
})

// Each blank is sized to its answer: "A __________ is..." with answer "field" becomes "A _____ is..."
// A question with two answers has two ans rows; they fill the blanks in order.
// (A single row like "primary key; foreign key" is split on the semicolon.)
function blank(answer) {
	return '<span class="blank" role="button" tabindex="0" data-answer="' & encodeForHTMLAttribute(answer) & '">'
		& reReplace(answer, '[^ ]', '_', 'all') & '</span>' // Spaces in the answer stay spaces
}
qtext = ''
if (q.recordCount) {
	ansRows = queryExecute("
		SELECT ansname
		FROM ans
		WHERE ans_q = :qid
		ORDER BY ansid
	", {
		qid: { value: q.qid, cfsqltype: 'cf_sql_integer' }
	})
	answers = []
	for (row in ansRows) {
		arrayAppend(answers, row.ansname)
	}
	if (arrayLen(answers) == 1) {
		answers = listToArray(answers[1], ';')
	}
	allAnswers = arrayToList(answers, '; ')
	blanks = reMatch('_{2,}', q.qname)
	pos = 1
	i = 0
	while (true) {
		found = reFind('_{2,}', q.qname, pos, true)
		if (!found.pos[1]) {
			break
		}
		i++
		if (arrayLen(blanks) == arrayLen(answers)) {
			answer = trim(answers[i])
		} else {
			answer = trim(allAnswers)
		}
		qtext &= mid(q.qname, pos, found.pos[1] - pos) & blank(answer)
		pos = found.pos[1] + found.len[1]
	}
	qtext &= mid(q.qname, pos, len(q.qname) - pos + 1)
	if (!arrayLen(blanks)) {
		qtext &= '<br>' & blank(trim(allAnswers))
	}
} else {
	// Nothing left to answer: list every question with its answer(s) underneath
	review = queryExecute("
		SELECT q.qid, q.qname, ans.ansname
		FROM q
		LEFT JOIN ans ON ans.ans_q = q.qid
		WHERE q.q_act = :actid
		ORDER BY q.qid, ans.ansid
	", {
		actid: { value: form.actid, cfsqltype: 'cf_sql_integer' }
	})
	reviewHtml = ''
	lastQid = 0
	for (row in review) {
		if (row.qid != lastQid) {
			if (lastQid) {
				reviewHtml &= '</li>'
			}
			reviewHtml &= '<li class="mb-3"><div>' & row.qname & '</div>'
			lastQid = row.qid
		}
		if (len(row.ansname)) {
			reviewHtml &= '<div class="fw-bold fg-success">' & encodeForHTML(row.ansname) & '</div>'
		}
	}
	if (lastQid) {
		reviewHtml &= '</li>'
	}
}
</cfscript>

<cfoutput>
<cfif q.recordCount>
	<div class="card" data-qid="#q.qid#">
		<div class="card-body">
			<p class="card-text">#qtext#</p>
		</div>
		<div class="card-footer-slide">
			<form class="card-footer" method="post" action="#cgi.script_name#?id=#request.usr.id#&actid=#form.actid#">
				<input type="hidden" name="qid" value="#q.qid#">
				<button type="submit" id="save" class="btn-solid theme-primary btn-styled">Save</button>
			</form>
		</div>
	</div>
<cfelse>
	<div class="card">
		<div class="card-body">
			<cfif len(reviewHtml)>
				<ol class="mb-0">#reviewHtml#</ol>
			<cfelse>
				No questions found.
			</cfif>
		</div>
		<cfif len(reviewHtml)>
			<div class="card-footer">
				<a href="#request.home#?id=#request.usr.id#" class="btn-solid theme-success btn-styled">Finished!</a>
			</div>
		</cfif>
	</div>
</cfif>
<cfinclude template="/Inc/footer6.cfm">
</cfoutput>
