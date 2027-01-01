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
		writeLog(type="warning", text="IYKYK/Excel.cfm could not load steps: " & e.message)
		stepRows = queryNew("stepid")
	}
	lastStep = 0
	for (row in stepRows) {
		if (row.stepid != lastStep) {
			step = {}
			step["id"] = row.stepid
			step["text"] = simText(row, "stepname")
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

startCells = []
formatCells = []
if (val(form.actid)) {
	try {
		prefillRows = new dbo.proc().usr("prefill.where_act", int(val(form.actid)))
	} catch (any e) {
		writeLog(type="warning", text="IYKYK/Excel.cfm could not load prefilled cells: " & e.message)
		prefillRows = queryNew("prefillcell")
	}
	for (row in prefillRows) {
		address = uCase(trim(simText(row, "prefillcell")))
		if (reFind("^[A-W][1-9][0-9]{0,3}$", address)) {
			arrayAppend(startCells, simJSONString(address) & ":" & simJSONString(simText(row, "prefillvalue")))
			if (reFind("^[T-W]([2-9]|1[0-7])$", address)) {
				arrayAppend(formatCells, simJSONString(address) & ":{" & simJSONString("num") & ":{" & simJSONString("kind") & ":" & simJSONString("number") & "," & simJSONString("places") & ":3}}")
			}
		}
	}
	if (arrayLen(startCells)) {
		arrayAppend(startCells, '"_widths":{"A":6,"B":14,"C":5,"D":6,"E":5,"F":5,"G":6,"H":5,"I":5,"J":5,"K":5,"L":6,"M":5,"N":5,"O":6,"P":5,"Q":5,"R":6,"S":7,"T":7,"U":7,"V":7,"W":7}')
		if (arrayLen(formatCells)) {
			arrayAppend(startCells, '"_formats":{"cells":{' & arrayToList(formatCells, ",") & "}}")
		}
	}
}
startSheet = "{" & arrayToList(startCells, ",") & "}"

simJs = getFileInfo(getDirectoryFromPath(getCurrentTemplatePath()) & "../Excel/simulator.js")
simJsVer = dateFormat(simJs.lastmodified, "yyyymmdd") & timeFormat(simJs.lastmodified, "HHmmss")

include "/Inc/header6.cfm"
</cfscript>

<cfoutput>
<div class="iykyk-page">
<div class="iykyk-bar float-end" id="iykykBar"></div>
<div id="sim" class="sim" aria-label="Excel simulator" data-mode="check" data-cols="23" data-steps="#encodeForHTMLAttribute(serializeJSON(steps))#" data-start="#encodeForHTMLAttribute(startSheet)#" data-sheet="#encodeForHTMLAttribute(savedSheet)#" data-done="../Excel/done.cfm" data-startover="startover.cfm" data-home="#encodeForHTMLAttribute(request.home & '?id=' & request.usr.id)#"></div>
</div>
<script src="../Excel/simulator.js?v=#simJsVer#"></script>
</cfoutput>

<cfinclude template="/Inc/footer6.cfm">
