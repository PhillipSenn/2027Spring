<cfscript>
request.container = "container-fluid"
param form.actid = 0;

// Returns a column as a string, treating NULL as "".
function simText(row, column) {
	if (!structKeyExists(row, column) || isNull(row[column])) return ""
	return toString(row[column])
}

steps = []
savedSheet = ""
if (val(form.actid)) {
	try {
		stepRows = new dbo.proc().usr("step.where_act", int(val(form.actid)))
	} catch (any e) {
		// The simulator tables have not been created yet (see Excel/sim.sql).
		writeLog(type="warning", text="Excel/sim4.cfm could not load steps: " & e.message)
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

// Start from the sheet this student saved in the sim3 activity.
previousAct = 100350
startSheet = ""
try {
	previous = queryExecute("
		SELECT TOP 1 donesheet
		FROM done
		JOIN grade ON gradeid = done_grade
		JOIN usr ON usrid = grade_usr
		WHERE usr.id = :id
		AND grade_act = :actid
		ORDER BY doneid DESC
	", {
		id: { value: request.usr.id, cfsqltype: "cf_sql_varchar" },
		actid: { value: previousAct, cfsqltype: "cf_sql_integer" }
	})
	if (previous.recordCount && !isNull(previous.donesheet)) startSheet = previous.donesheet
} catch (any e) {
	writeLog(type="warning", text="Excel/sim4.cfm could not load the sim3 sheet: " & e.message)
}

include "/Inc/header6.cfm"
</cfscript>

<cfoutput><div id="sim" class="sim" aria-label="Excel simulator" data-steps="#encodeForHTMLAttribute(serializeJSON(steps))#" data-start="#encodeForHTMLAttribute(startSheet)#" data-sheet="#encodeForHTMLAttribute(savedSheet)#" data-home="#encodeForHTMLAttribute(request.home & '?id=' & request.usr.id)#"></div></cfoutput>

<cfinclude template="/Inc/footer6.cfm">
