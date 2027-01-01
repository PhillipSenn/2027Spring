component {
	variables.datasource = ""

	function init(datasource) {
		if (IsDefined("arguments.datasource")) variables.datasource = arguments.datasource
		return this
	}

	function usr(proc,params) {
		var arrParams = []
		if (IsDefined('arguments.params') && !isEmptyParams(params)) {
			if (IsArray(params)) {
				arrParams = Duplicate(params)
			} else {
				ArrayAppend(arrParams,params)
			}
		}
		ArrayPrepend(arrParams,request.usr.id)
		return exec(proc,arrParams)
	}

	function exec(proc,params) {
		var result = 0
		var arrParams = []
		var i = 0
		var attrs = { procedure: proc }
		if (IsDefined('arguments.params') && !isEmptyParams(params)) {
			if (IsArray(params)) {
				arrParams = params
			} else {
				ArrayAppend(arrParams,params)
			}
		}
		if (len(variables.datasource)) attrs.datasource = variables.datasource
		cfstoredproc(attributeCollection=attrs) {
			for (i=1;i <= ArrayLen(arrParams);i++) {
				cfprocparam(value=arrParams[i], cfsqltype='cf_sql_varchar')
			}
			cfprocresult(name='result')
		}
		return result
	}

	private boolean function isEmptyParams(params) {
		if (IsArray(params)) {
			return !ArrayLen(params)
		}
		if (IsStruct(params)) {
			return StructIsEmpty(params)
		}
		return false
	}
}
