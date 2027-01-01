<cfscript>
request.container = "container-fluid"
param form.actid = 0;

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
	namedSheets = {}
	namedOrder = []
	for (row in prefillRows) {
		cell = trim(simText(row, "prefillcell"))
		bang = find("!", cell)
		sheetName = ""
		address = uCase(cell)
		if (bang) {
			sheetName = trim(left(cell, bang - 1))
			address = uCase(trim(mid(cell, bang + 1, len(cell))))
		}
		if (reFind("^[A-Z][1-9][0-9]{0,3}$", address)) {
			valueJSON = simJSONString(simText(row, "prefillvalue"))
			if (!len(sheetName)) {
				arrayAppend(startCells, simJSONString(address) & ":" & valueJSON)
				// prefillformat is added by Excel/simulator_100353.sql.
				cellFormat = simText(row, "prefillformat")
				if (len(cellFormat)) arrayAppend(startFormats, simJSONString(address) & ":" & simJSONString(cellFormat))
			} else {
				if (!structKeyExists(namedSheets, sheetName)) {
					namedSheets[sheetName] = []
					arrayAppend(namedOrder, sheetName)
				}
				arrayAppend(namedSheets[sheetName], simJSONString(address) & ":" & valueJSON)
			}
		}
	}
	if (arrayLen(startFormats)) arrayAppend(startCells, '"_prefill":{' & arrayToList(startFormats, ",") & "}")
	if (arrayLen(namedOrder)) {
		namedJSON = []
		for (i = 1; i <= arrayLen(namedOrder); i++) {
			sheetName = namedOrder[i]
			arrayAppend(namedJSON, simJSONString(sheetName) & ":{" & arrayToList(namedSheets[sheetName], ",") & "}")
		}
		arrayAppend(startCells, '"_named":{' & arrayToList(namedJSON, ",") & "}")
	}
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
