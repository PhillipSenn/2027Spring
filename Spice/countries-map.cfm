<cfscript>
jsonPath = expandPath('countries-map.json')
jsonText = fileRead(jsonPath, 'utf-8')
cfcontent(type='application/json; charset=utf-8', reset=true)
writeOutput(jsonText)
</cfscript>
