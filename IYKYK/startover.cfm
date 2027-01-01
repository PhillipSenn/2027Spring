<cfscript>
setting showdebugoutput = false;
param form.actid = 0;

actid = int(val(form.actid))
if (actid && structKeyExists(request, "usr")) {
	queryExecute("
		DELETE d
		FROM done d
		JOIN grade g ON g.gradeid = d.done_grade
		JOIN step s ON s.stepid = d.done_step
		WHERE g.grade_usr = :usrid
		AND g.grade_act = :actid
		AND s.step_act = :actid
	", {
		usrid: { value: request.usr.usrid, cfsqltype: "cf_sql_integer" },
		actid: { value: actid, cfsqltype: "cf_sql_integer" }
	})
	queryExecute("
		UPDATE grade
		SET earned = 0
		WHERE grade_usr = :usrid
		AND grade_act = :actid
	", {
		usrid: { value: request.usr.usrid, cfsqltype: "cf_sql_integer" },
		actid: { value: actid, cfsqltype: "cf_sql_integer" }
	})
}
</cfscript>
<cfcontent type="text/plain" reset="true">0
