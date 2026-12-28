component {
this.name = 'lr2027Spring'
this.datasource = 'lr2027Spring'
this.sessionmanagement = true
this.tag.location.addtoken = false
this.nullSupport = true

this.app	= getCurrentTemplatePath() // C:\inetpub\wwwroot\PhillipSenn\2027Spring\application.cfc
this.root	= getDirectoryFromPath(this.app) // C:\inetpub\wwwroot\PhillipSenn\2027Spring\
this.mappings['/inc'] = this.root & 'inc\' // C:\inetpub\wwwroot\PhillipSenn\2027Spring\inc\
this.mappings['/dbo'] = this.root & 'dbo\' // C:\inetpub\wwwroot\PhillipSenn\2027Spring\dbo\
this.serialization = {}
this.serialization.dateTimeFormat = 'iso8601' // 2025-12-20T13:45:00Z
this.scriptProtect = 'url,cookie,cgi'

function onRequestStart(targetPage) {
	setting showdebugoutput=false;
	structAppend(form,url,false)
	request.home = '/2027Spring/' // Trailing slash so that everywhere it's used we don't need a slash
	if (!structKeyExists(form, 'id') && structKeyExists(session, 'id')) {
		form.id = session.id
	}
	if (structKeyExists(form,'id') and len(form.id) == 36 
		and Mid(form.id,9,1) == '-'
		and Mid(form.id,14,1) == '-'
		and Mid(form.id,19,1) == '-'
		and Mid(form.id,24,1) == '-') {
		request.usr = new dbo.proc().exec('usr.where_id',form.id)
		if (!request.usr.recordcount) {
			structDelete(session, 'id')
			writeoutput("Invalid user")
			return false
		}
	}
	if (structKeyExists(form, 'password')) {
		request.usr = new dbo.proc().exec('usr.where_password',form.password)
		if (!request.usr.recordCount) {
			structDelete(session, 'id')
			writeOutput('That password was not recognized.')
			return false
		}
	}
	if (!structKeyExists(request, 'usr')) {
		writeOutput('Missing id')
		return false
	}
	session.id = request.usr.id
	if (!len(request.usr.password) and lCase(getFileFromPath(targetPage)) != 'password.cfm') {
		location(request.home & 'password.cfm?id=' & request.usr.id)
	}
	request.cginame = getPageContext().getRequest().getServletPath()
	request.dir = getDirectoryFromPath(request.cgiName)
	request.scriptname = cgi.SCRIPT_NAME
	if (len(cgi.QUERY_STRING)) {
		request.scriptname &= '?' & cgi.QUERY_STRING
	}
}

}
