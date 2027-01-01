<cfscript>
param form.actid = 0;
param form.qid = 0;
param form.ansid = "";

function questionHTML(raw) {
	var html = encodeForHTML(raw & "")
	html = replaceNoCase(html, "&lt;br&gt;", "<br>", "all")
	html = replaceNoCase(html, "&lt;br/&gt;", "<br>", "all")
	html = replaceNoCase(html, "&lt;br /&gt;", "<br>", "all")
	html = replaceNoCase(html, "&lt;br" & chr(47) & "&gt;", "<br>", "all")
	html = replaceNoCase(html, "&lt;br&##x2f;&gt;", "<br>", "all")
	html = replaceNoCase(html, "&lt;strong&gt;", "<strong>", "all")
	html = replaceNoCase(html, "&lt;" & chr(47) & "strong&gt;", "</strong>", "all")
	html = replaceNoCase(html, "&lt;&##x2f;strong&gt;", "</strong>", "all")
	html = replaceNoCase(html, "&lt;&##47;strong&gt;", "</strong>", "all")
	return html
}

function pickedIds(raw) {
	ids = {}
	if (!len(trim(raw))) {
		return ids
	}
	for (item in listToArray(raw)) {
		if (val(item)) {
			ids[toString(val(item))] = true
		}
	}
	return ids
}

function answersMatch(ansQuery, picked) {
	correctCount = 0
	for (row in ansQuery) {
		isCorrect = val(row.correct_ans) GT 0
		isPicked = structKeyExists(picked, toString(row.ansid))
		if (isCorrect) {
			correctCount++
			if (!isPicked) {
				return false
			}
		} else if (isPicked) {
			return false
		}
	}
	for (pickedId in picked) {
		found = false
		for (row in ansQuery) {
			if (toString(row.ansid) EQ pickedId) {
				found = true
				break;
			}
		}
		if (!found) {
			return false
		}
	}
	return correctCount GT 0
}

if (val(form.qid) && len(trim(form.ansid))) {
	pickedQ = queryExecute("
		SELECT qid
		FROM q
		WHERE qid = :qid
		AND q_act = :actid
	", {
		qid: { value: val(form.qid), cfsqltype: "cf_sql_integer" },
		actid: { value: val(form.actid), cfsqltype: "cf_sql_integer" }
	})
	if (pickedQ.recordCount) {
		pickedAns = queryExecute("
			SELECT ans.ansid, correct.correct_ans
			FROM ans
			LEFT JOIN correct ON correct.correct_ans = ans.ansid
			WHERE ans.ans_q = :qid
			ORDER BY ans.ansid
		", {
			qid: { value: val(form.qid), cfsqltype: "cf_sql_integer" }
		})
		new dbo.proc().usr("guess.merge_ansids", form.ansid)
		if (answersMatch(pickedAns, pickedIds(form.ansid))) {
			new dbo.proc().usr("poll.merge_q_all", val(form.qid))
			location(request.home & "?id=" & request.usr.id, false)
		}
	}
}

q = queryExecute("
	SELECT TOP 1 qid, qname
	FROM q
	WHERE q_act = :actid
	ORDER BY qsort, qid
", {
	actid: { value: val(form.actid), cfsqltype: "cf_sql_integer" }
})
ans = queryExecute("
	SELECT ans.ansid, ans.ansname, correct.correct_ans
	FROM ans
	LEFT JOIN correct ON correct.correct_ans = ans.ansid
	WHERE ans.ans_q = :qid
	ORDER BY ans.ansid
", {
	qid: { value: q.recordCount ? q.qid : 0, cfsqltype: "cf_sql_integer" }
})
correctCount = 0
for (row in ans) {
	if (val(row.correct_ans)) {
		correctCount++
	}
}
multiCorrect = correctCount GT 1
include "/Inc/header6.cfm"
</cfscript>

<cfoutput>
<div class="card video-question">
	<cfif q.recordCount>
		<div class="card-header theme-primary theme-subtle">#questionHTML(q.qname)#</div>
		<form method="post" action="question.cfm?id=#encodeForURL(request.usr.id)#&amp;actid=#val(form.actid)#">
			<div class="card-body">
				<input type="hidden" name="qid" value="#q.qid#">
				<div class="form-group">
					<div class="vstack gap-2">
						<cfloop query="ans">
							<div class="form-field form-field-card">
								<cfif multiCorrect>
									<input class="check" type="checkbox" name="ansid" id="ans#ans.ansid#" value="#ans.ansid#"<cfif val(ans.correct_ans)> data-correct="1"</cfif>>
								<cfelse>
									<input class="radio" type="radio" name="ansid" id="ans#ans.ansid#" value="#ans.ansid#" required<cfif val(ans.correct_ans)> data-correct="1"</cfif>>
								</cfif>
								<label for="ans#ans.ansid#">#encodeForHTML(ans.ansname)#</label>
							</div>
						</cfloop>
					</div>
				</div>
			</div>
			<div class="card-footer">
				<button type="submit" id="saveBtn" class="btn-outline theme-success btn-styled" disabled>Save</button>
			</div>
		</form>
	<cfelse>
		<div class="card-body">No question found.</div>
	</cfif>
</div>
<cfinclude template="/Inc/footer6.cfm">
</cfoutput>
