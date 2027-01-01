<cfscript>
// MS-Access relationships simulator.
// The datasource has the same name as this file (student.cfm uses "student").
// Each q row for the activity names a table to show, and its ans rows name
// that table's fields. Keys, data types, and records come from the datasource.
// An activity with no q rows shows every table in the datasource.

request.container = "container-fluid";
param form.actid = 0;

accFile = getFileFromPath(getCurrentTemplatePath());
accDatasource = left(accFile, len(accFile) - 4);
accLink = listLast(getDirectoryFromPath(getCurrentTemplatePath()), "\/") & "/" & accFile;
request.title = accDatasource;

// Returns a query cell as a string, treating NULL as "".
function accText(required query rows, required string column, required numeric r) {
	if (isNull(arguments.rows[arguments.column][arguments.r])) return "";
	return toString(arguments.rows[arguments.column][arguments.r]);
}

// Quotes a string for JSON. serializeJSON would turn text such as "No" or "1.50" into other types.
function accJSON(required string text) {
	var out = replace(arguments.text, "\", "\\", "all");
	out = replace(out, '"', '\"', "all");
	out = replace(out, chr(13), "\r", "all");
	out = replace(out, chr(10), "\n", "all");
	out = replace(out, chr(9), "\t", "all");
	out = reReplace(out, "[\x00-\x1f]", " ", "all");
	return '"' & out & '"';
}

function accIdent(required string name) {
	return "[" & replace(arguments.name, "]", "]]", "all") & "]";
}

// Maps a SQL Server type to the kind of data Access would store.
function accKind(required string sqlType) {
	if (listFindNoCase("tinyint,smallint,int,bigint,decimal,numeric,float,real,money,smallmoney", arguments.sqlType)) return "number";
	if (arguments.sqlType == "bit") return "yesno";
	if (listFindNoCase("date,datetime,datetime2,smalldatetime,datetimeoffset,time", arguments.sqlType)) return "date";
	return "text";
}

function accTypeName(required string sqlType, required boolean identity, required numeric size) {
	if (arguments.identity) return "AutoNumber";
	if (listFindNoCase("money,smallmoney", arguments.sqlType)) return "Currency";
	switch (accKind(arguments.sqlType)) {
		case "number": return "Number";
		case "yesno": return "Yes/No";
		case "date": return "Date/Time";
	}
	if (arguments.size > 255) return "Long Text";
	return "Short Text";
}

// Finds the activity for this page when it is opened without an actid.
if (!val(form.actid)) {
	accAct = queryExecute("
		SELECT TOP 1 actid
		FROM act
		WHERE actlink = :link
		ORDER BY actid DESC
	", {
		link: { value: accLink, cfsqltype: "cf_sql_varchar" }
	});
	if (accAct.recordCount) form.actid = accAct.actid;
}

// Tables and fields chosen for this activity.
accWanted = [];
accAnsIds = {};
accBuilt = {};
if (val(form.actid)) {
	// Relationships this student has already built.
	accGuesses = queryExecute("
		SELECT guess.guess_ans
		FROM guess
		JOIN grade ON grade.gradeid = guess.guess_grade
		JOIN usr ON usr.usrid = grade.grade_usr
		WHERE usr.id = :id AND grade.grade_act = :actid
	", {
		id: { value: request.usr.id, cfsqltype: "cf_sql_varchar" },
		actid: { value: int(val(form.actid)), cfsqltype: "cf_sql_integer" }
	});
	for (accR = 1; accR <= accGuesses.recordCount; accR++) {
		accBuilt[accText(accGuesses, "guess_ans", accR)] = true;
	}

	accDef = queryExecute("
		SELECT q.qid, q.qname, ans.ansid, ans.ansname
		FROM q
		LEFT JOIN ans ON ans.ans_q = q.qid
		WHERE q.q_act = :actid
		ORDER BY q.qsort, q.qid, ans.ansid
	", {
		actid: { value: int(val(form.actid)), cfsqltype: "cf_sql_integer" }
	});
	accLastQ = 0;
	for (accR = 1; accR <= accDef.recordCount; accR++) {
		accName = trim(accText(accDef, "qname", accR));
		if (!len(accName)) continue;
		if (accDef.qid[accR] != accLastQ) {
			arrayAppend(accWanted, { name: accName, fields: [] });
			accLastQ = accDef.qid[accR];
		}
		accFieldName = trim(accText(accDef, "ansname", accR));
		if (len(accFieldName)) {
			arrayAppend(accWanted[arrayLen(accWanted)].fields, accFieldName);
			// guess.merge_ans gives credit for fields with an underscore in the name.
			if (find("_", accFieldName)) accAnsIds[accName & "." & accFieldName] = int(accDef.ansid[accR]);
		}
	}
}

// The real structure of the datasource.
accSchema = {};
accSchemaOrder = [];
accForeign = [];
accError = "";
try {
	accCols = queryExecute("
		SELECT s.name AS schema_name
			,t.name AS table_name
			,c.name AS column_name
			,TYPE_NAME(c.system_type_id) AS type_name
			,CAST(c.is_identity AS int) AS is_identity
			,CAST(c.is_nullable AS int) AS is_nullable
			,CASE WHEN c.max_length > 0 AND TYPE_NAME(c.system_type_id) IN ('nvarchar','nchar')
				THEN c.max_length / 2 ELSE c.max_length END AS col_size
			,CASE WHEN EXISTS (
				SELECT 1
				FROM sys.indexes i
				JOIN sys.index_columns ic ON ic.object_id = i.object_id AND ic.index_id = i.index_id
				WHERE i.object_id = c.object_id AND ic.column_id = c.column_id AND i.is_primary_key = 1
			) THEN 1 ELSE 0 END AS is_pk
		FROM sys.tables t
		JOIN sys.schemas s ON s.schema_id = t.schema_id
		JOIN sys.columns c ON c.object_id = t.object_id
		WHERE t.is_ms_shipped = 0 AND t.name <> 'sysdiagrams'
		ORDER BY t.name, c.column_id
	", {}, { datasource: accDatasource });

	for (accR = 1; accR <= accCols.recordCount; accR++) {
		accName = accText(accCols, "table_name", accR);
		if (!structKeyExists(accSchema, accName)) {
			accSchema[accName] = { name: accName, schema: accText(accCols, "schema_name", accR), cols: {}, order: [] };
			arrayAppend(accSchemaOrder, accName);
		}
		accCol = {
			name: accText(accCols, "column_name", accR),
			type: accText(accCols, "type_name", accR),
			identity: val(accCols.is_identity[accR]) == 1,
			nullable: val(accCols.is_nullable[accR]) == 1,
			size: val(accCols.col_size[accR]),
			pk: val(accCols.is_pk[accR]) == 1
		};
		accSchema[accName].cols[accCol.name] = accCol;
		arrayAppend(accSchema[accName].order, accCol.name);
	}

	accFks = queryExecute("
		SELECT OBJECT_NAME(fk.referenced_object_id) AS one_table
			,COL_NAME(fk.referenced_object_id, fk.referenced_column_id) AS one_field
			,OBJECT_NAME(fk.parent_object_id) AS many_table
			,COL_NAME(fk.parent_object_id, fk.parent_column_id) AS many_field
		FROM sys.foreign_key_columns fk
		ORDER BY fk.constraint_object_id, fk.constraint_column_id
	", {}, { datasource: accDatasource });
	for (accR = 1; accR <= accFks.recordCount; accR++) {
		arrayAppend(accForeign, [
			accText(accFks, "one_table", accR), accText(accFks, "one_field", accR),
			accText(accFks, "many_table", accR), accText(accFks, "many_field", accR)
		]);
	}
} catch (any e) {
	writeLog(type="warning", text=accLink & " could not read datasource " & accDatasource & ": " & e.message);
	accError = "The " & accDatasource & " database could not be opened.";
}

if (!arrayLen(accWanted)) {
	for (accName in accSchemaOrder) arrayAppend(accWanted, { name: accName, fields: [] });
}

// Combine the chosen fields with what the datasource knows about them.
accTables = [];
accTableAt = {};
accKeys = {};
for (accWant in accWanted) {
	if (structKeyExists(accTableAt, accWant.name)) continue;
	accReal = structKeyExists(accSchema, accWant.name) ? accSchema[accWant.name] : { name: "", schema: "", cols: {}, order: [] };
	accNames = arrayLen(accWant.fields) ? accWant.fields : accReal.order;
	accTable = { name: accWant.name, fields: [], at: {}, rows: "[]", total: 0, real: len(accReal.name) > 0 };
	accSelect = [];
	accOrderBy = "";

	for (accFieldName in accNames) {
		if (structKeyExists(accTable.at, accFieldName)) continue;
		if (structKeyExists(accReal.cols, accFieldName)) {
			accCol = accReal.cols[accFieldName];
			accField = {
				name: accFieldName,
				col: accCol.name,
				kind: accKind(accCol.type),
				type: accTypeName(accCol.type, accCol.identity, accCol.size),
				pk: accCol.pk,
				required: !accCol.nullable
			};
			if (accField.kind == "date") {
				arrayAppend(accSelect, "CONVERT(varchar(30), " & accIdent(accCol.name) & ", 101)");
			} else if (listFindNoCase("binary,varbinary,image,timestamp,geography,geometry,hierarchyid", accCol.type)) {
				arrayAppend(accSelect, "CAST(NULL AS varchar(1))");
			} else {
				arrayAppend(accSelect, "CAST(" & accIdent(accCol.name) & " AS nvarchar(max))");
			}
			accSelect[arrayLen(accSelect)] &= " AS c" & arrayLen(accSelect);
			accField.alias = "c" & arrayLen(accSelect);
			if (accCol.pk && !len(accOrderBy)) accOrderBy = " ORDER BY " & accIdent(accCol.name);
		} else {
			// A field that exists only in ans.
			accIsKey = accFieldName == accWant.name & "id";
			accIsNum = accIsKey || reFindNoCase("id$", accFieldName) > 0 || findNoCase(accWant.name & "_", accFieldName) == 1;
			accField = {
				name: accFieldName,
				col: accFieldName,
				kind: accIsNum ? "number" : "text",
				type: accIsKey ? "AutoNumber" : (accIsNum ? "Number" : "Short Text"),
				pk: accIsKey,
				required: accIsKey,
				alias: ""
			};
		}
		arrayAppend(accTable.fields, accField);
		accTable.at[accFieldName] = arrayLen(accTable.fields);
		if (accField.pk && !structKeyExists(accKeys, accTable.name)) accKeys[accTable.name] = accField.name;
	}

	if (arrayLen(accSelect)) {
		try {
			accFrom = " FROM " & accIdent(accReal.schema) & "." & accIdent(accReal.name);
			accData = queryExecute("SELECT TOP 500 " & arrayToList(accSelect, ", ") & accFrom & accOrderBy, {}, { datasource: accDatasource });
			accTable.total = accData.recordCount;
			if (accData.recordCount == 500) {
				accCount = queryExecute("SELECT COUNT(*) AS n" & accFrom, {}, { datasource: accDatasource });
				accTable.total = accCount.n;
			}
			accRows = [];
			for (accR = 1; accR <= accData.recordCount; accR++) {
				accCells = [];
				for (accField in accTable.fields) {
					arrayAppend(accCells, accJSON(len(accField.alias) ? accText(accData, accField.alias, accR) : ""));
				}
				arrayAppend(accRows, "[" & arrayToList(accCells, ",") & "]");
			}
			accTable.rows = "[" & arrayToList(accRows, ",") & "]";
		} catch (any e) {
			writeLog(type="warning", text=accLink & " could not read table " & accReal.name & ": " & e.message);
		}
	}

	arrayAppend(accTables, accTable);
	accTableAt[accTable.name] = arrayLen(accTables);
}

// Expected relationships: foreign keys in the datasource, then fields named
// like student_curriculum or like another table's primary key.
accPairs = [];
accPaired = {};
function accAddPair(required string oneTable, required string oneField, required string manyTable, required string manyField) {
	var one = 0;
	var many = 0;
	var id = "";
	var ansid = 0;
	if (!structKeyExists(variables.accTableAt, arguments.oneTable) || !structKeyExists(variables.accTableAt, arguments.manyTable)) return;
	if (arguments.oneTable == arguments.manyTable) return;
	one = variables.accTables[variables.accTableAt[arguments.oneTable]];
	many = variables.accTables[variables.accTableAt[arguments.manyTable]];
	if (!structKeyExists(one.at, arguments.oneField) || !structKeyExists(many.at, arguments.manyField)) return;
	id = many.name & "." & arguments.manyField;
	if (structKeyExists(variables.accPaired, id)) return;
	variables.accPaired[id] = true;
	if (structKeyExists(variables.accAnsIds, id)) ansid = variables.accAnsIds[id];
	arrayAppend(variables.accPairs, "[" & accJSON(one.name) & "," & accJSON(one.fields[one.at[arguments.oneField]].name)
		& "," & accJSON(many.name) & "," & accJSON(many.fields[many.at[arguments.manyField]].name) & "," & ansid
		& "," & (ansid && structKeyExists(variables.accBuilt, ansid) ? "true" : "false") & "]");
}

for (accFk in accForeign) accAddPair(accFk[1], accFk[2], accFk[3], accFk[4]);

for (accTable in accTables) {
	for (accField in accTable.fields) {
		for (accOther in accTables) {
			if (accOther.name == accTable.name || !structKeyExists(accKeys, accOther.name)) continue;
			accKey = accKeys[accOther.name];
			if (accField.name == accTable.name & "_" & accOther.name
				|| accField.name == accTable.name & "_" & accKey
				|| (!accField.pk && accField.name == accKey)) {
				accAddPair(accOther.name, accKey, accTable.name, accField.name);
			}
		}
	}
}

accOut = [];
for (accTable in accTables) {
	accFieldsOut = [];
	for (accField in accTable.fields) {
		arrayAppend(accFieldsOut, '{"name":' & accJSON(accField.name)
			& ',"kind":' & accJSON(accField.kind)
			& ',"type":' & accJSON(accField.type)
			& ',"pk":' & (accField.pk ? "true" : "false")
			& ',"required":' & (accField.required ? "true" : "false") & "}");
	}
	arrayAppend(accOut, '{"name":' & accJSON(accTable.name)
		& ',"fields":[' & arrayToList(accFieldsOut, ",") & "]"
		& ',"total":' & int(accTable.total)
		& ',"rows":' & accTable.rows & "}");
}
accData = '{"database":' & accJSON(accDatasource)
	& ',"home":' & accJSON(request.home & "?id=" & request.usr.id)
	& ',"error":' & accJSON(accError)
	& ',"tables":[' & arrayToList(accOut, ",") & "]"
	& ',"pairs":[' & arrayToList(accPairs, ",") & "]}";

include "/Inc/header6.cfm";
</cfscript>

<cfoutput><div id="acc" class="acc" aria-label="Access relationships simulator" data-model="#encodeForHTMLAttribute(accData)#"></div></cfoutput>

<cfinclude template="/Inc/footer6.cfm">
