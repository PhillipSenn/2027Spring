<cfscript>
param form.actid = 0;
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
			break;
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
		// No blanks in the question: each answer goes in its own paragraph, and each must be clicked
		for (answer in answers) {
			qtext &= '<p class="answer mt-3 mb-0">' & blank(trim(answer)) & '</p>'
		}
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
			<div class="row">
				<div class="col">
					<div class="card-text typing">#qtext#</div>
				</div>
				<div class="col-auto border-start ps-4">
					<div class="speed">
						<div id="speedLabel" class="speed-label">Typing delay</div>
						<div class="speed-box">
							<div id="speed" class="speed-value" role="spinbutton" tabindex="0" aria-labelledby="speedLabel"
								aria-valuemin="0" aria-valuemax="150" aria-valuenow="45" data-steps="0,10,20,45,70,100,150">45 ms</div>
							<div class="speed-arrows">
								<button type="button" class="speed-up" tabindex="-1" aria-label="Longer delay">&##9650;</button>
								<button type="button" class="speed-down" tabindex="-1" aria-label="Shorter delay">&##9660;</button>
							</div>
						</div>					</div>
				</div>
			</div>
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
