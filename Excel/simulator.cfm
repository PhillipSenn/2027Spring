<cfscript>
request.container = "container-fluid"
param form.actid = 0

// Returns a column as a string, treating NULL as "".
function simText(row, column) {
	if (!structKeyExists(row, column) || isNull(row[column])) return ""
	return toString(row[column])
}

// Quotes a string for JSON. serializeJSON would turn text such as "No" or "1.50" into other types.
function simJSONString(text) {
	var out = replace(text, "\", "\\", "all")
	out = replace(out, '"', '\"', "all")
	out = replace(out, chr(13), "\r", "all")
	out = replace(out, chr(10), "\n", "all")
	out = replace(out, chr(9), "\t", "all")
	return '"' & out & '"'
}

steps = []
savedSheet = ""
if (val(form.actid)) {
	try {
		stepRows = new dbo.proc().usr("step.where_act", int(val(form.actid)))
	} catch (any e) {
		// The simulator tables have not been created yet (see Excel/sim.sql).
		writeLog(type="warning", text="Excel/simulator.cfm could not load steps: " & e.message)
		stepRows = queryNew("stepid")
	}
	lastStep = 0
	for (row in stepRows) {
		if (row.stepid != lastStep) {
			step = {}
			step["id"] = row.stepid
			step["text"] = simText(row, "stepname")
			step["hint"] = simText(row, "stephint")
			step["done"] = val(row.isdone) ? 1 : 0
			step["tests"] = []
			arrayAppend(steps, step)
			lastStep = row.stepid
		}
		if (len(simText(row, "testid"))) {
			check = {}
			check["cell"] = uCase(trim(simText(row, "testcell")))
			check["type"] = lCase(trim(simText(row, "testtype")))
			check["value"] = simText(row, "testvalue")
			arrayAppend(step["tests"], check)
		}
		if (len(simText(row, "donesheet"))) savedSheet = simText(row, "donesheet")
	}
}

// Start from the cells prefilled for this activity.
startCells = []
if (val(form.actid)) {
	try {
		prefillRows = new dbo.proc().usr("prefill.where_act", int(val(form.actid)))
	} catch (any e) {
		// The prefill table has not been created yet (see Excel/simulator.sql).
		writeLog(type="warning", text="Excel/simulator.cfm could not load prefilled cells: " & e.message)
		prefillRows = queryNew("prefillcell")
	}
	startFormats = []
	for (row in prefillRows) {
		cell = uCase(trim(simText(row, "prefillcell")))
		if (reFind("^[A-Z][1-9][0-9]{0,3}$", cell)) {
			arrayAppend(startCells, simJSONString(cell) & ":" & simJSONString(simText(row, "prefillvalue")))
			// prefillformat is added by Excel/simulator_100353.sql.
			cellFormat = simText(row, "prefillformat")
			if (len(cellFormat)) arrayAppend(startFormats, simJSONString(cell) & ":" & simJSONString(cellFormat))
		}
	}
	if (arrayLen(startFormats)) arrayAppend(startCells, '"_prefill":{' & arrayToList(startFormats, ",") & "}")
}
startSheet = "{" & arrayToList(startCells, ",") & "}"

// Introduction shown in a modal when the page loads: one modal per q row,
// with each of its ans rows as a paragraph.
intro = []
if (val(form.actid)) {
	introRows = queryExecute("
		SELECT q.qid, q.qname, ans.ansname
		FROM q
		LEFT JOIN ans ON ans.ans_q = q.qid
		WHERE q.q_act = :actid
		ORDER BY q.qsort, q.qid, ans.ansid
	", {
		actid: { value: int(val(form.actid)), cfsqltype: "cf_sql_integer" }
	})
	lastQ = 0
	for (row in introRows) {
		if (row.qid != lastQ) {
			page = {}
			page["title"] = simText(row, "qname")
			page["body"] = []
			arrayAppend(intro, page)
			lastQ = row.qid
		}
		paragraph = simText(row, "ansname")
		if (len(trim(paragraph))) arrayAppend(page["body"], paragraph)
	}
}

include "/Inc/header6.cfm"
</cfscript>

<cfoutput><div id="sim" class="sim" aria-label="Excel simulator" data-steps="#encodeForHTMLAttribute(serializeJSON(steps))#" data-intro="#encodeForHTMLAttribute(serializeJSON(intro))#" data-start="#encodeForHTMLAttribute(startSheet)#" data-sheet="#encodeForHTMLAttribute(savedSheet)#" data-home="#encodeForHTMLAttribute(request.home & '?id=' & request.usr.id)#"></div></cfoutput>

<cfinclude template="/Inc/footer6.cfm">
