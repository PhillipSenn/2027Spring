<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta	name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
<cfscript>
param request.container = 'container-fluid lg:container';
param request.title = 'CSC175';
param request.ico = 'https://www.lr.edu/sites/default/files/favicon.ico';
param request.top = 'sticky-top';
param request.header = {};
param request.header.css = true;

param request.progress.bar = true;
param request.progress.anim = false;
param request.progress.width = 0;

param request.flush = true;
param request.script_name = cgi.script_name;
if (Len(cgi.query_string)) {
	request.script_name &= '?' & cgi.query_string
}
request.cgiName	= getPageContext().getRequest().getServletPath()
request.serverDir	= getDirectoryFromPath(request.cgiName)
request.serverFile= getFileFromPath(request.cgiName)
request.pgmDir		= ExpandPath(request.serverDir)
request.pgmName	= Left(request.serverFile,Len(request.serverFile)-4)
param request.jQueryUI = 'none';	// base, black-tie, blitzer, cupertino, dark-hive, dot-luv, eggplant, excite-bike, flick, hot-sneaks, humanity, le-frog, mint-choc, overcast, pepper-grinder, redmond, smoothness, south-street, start, sunny, swanky-purse, trontastic, ui-darkness, ui-lightness, vader
if (request.jQueryUI  != 'none') {
	writeoutput('<link	rel="stylesheet" href="https://code.jquery.com/ui/1.14.1/themes/' & request.jQueryUI & '/jquery-ui.css">' & chr(10))
}
param request.bootstrap = true;
if (request.bootstrap) {
	writeoutput('<link	rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif:ital,wght@0,100..900;1,100..900&display=swap">' & chr(10))
	writeoutput('<link	rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@6.0.0-alpha.2/dist/css/bootstrap.css">' & chr(10))
	writeoutput('<link	rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.2/font/bootstrap-icons.css">' & chr(10))
}
if (request.header.css) {
	writeoutput('<link	rel="stylesheet" href="' & request.home & 'Inc/css/header6.css">' & chr(10))
}
if (fileExists(request.pgmDir & request.pgmName & '.css')) {
	writeoutput('<link	rel="stylesheet" href="' & request.pgmName & '.css">' & chr(10))
}
writeoutput('<link	rel="icon" href="' & request.ico & '">' & chr(10))
param form.actid=0;
if (form.actid) {
	act = new dbo.proc().exec('act.where_act',form.actid)
	if (act.recordcount) {
		request.title = act.actname
	}
	// The nav links to the group and category pages pass grpid and catid, not actid
	actIds = queryExecute("
		SELECT act_grp AS grpid, act_cat AS catid
		FROM act
		WHERE actid = :actid
	", {
		actid: { value: form.actid, cfsqltype: 'cf_sql_integer' }
	})
	if (structKeyExists(request,'usr')) {
		grade = new dbo.proc().usr('grade.where_act',form.actid)
		if (request.progress.anim) {
			request.progress.width = 0
		} else {
			request.progress.width = min(100,val(grade.earned))
		}
		if (val(grade.earned)) {
			param request.progress.pct = grade.earned & '%';
		} else {
			param request.progress.pct = ''; // But don't overwrite it
		}
	}
}
writeoutput('<title>' & request.title & '</title>' & chr(10))
param request.jQuery = '';
if (request.jQuery == 'none') {
} else { // For .js files that are loaded before footer6.cfm
	writeoutput('<script src="https://cdn.jsdelivr.net/npm/jquery/dist/jquery.js"></script>' & chr(10))
}
param request.navbar = true;
param request.body = 'bg-1';
if (findNoCase('phillipsenn.com', cgi.server_name) && structKeyExists(cookie, 'admin')) {
	if (findNoCase('bg-1', request.body)) {
		request.body = replaceNoCase(request.body, 'bg-1', 'bg-subtle-danger')
	} else if (!findNoCase('bg-subtle-danger', request.body)) {
		request.body = listAppend(trim(request.body), 'bg-subtle-danger', ' ')
	}
}
writeoutput('</head>' & chr(10))
writeoutput('<body class="' & request.body & '">')
</cfscript>
<cfoutput>
<cfif request.navbar>
<div class="#request.container# #request.top#">
	<nav class="navbar navbar-expand bg-body py-0" data-bs-theme="dark">
		<a class="ms-5 me-0 navbar-brand" href="#request.home#?id=#request.usr.id#" aria-label="Home">
			CSC175
		</a>
		<form class="d-flex flex-grow-1 align-items-center">
			<ul id="main-navbar" class="navbar-nav me-auto">
				<cfif form.actid>
					<cfif len(act.grpname)>
						<li class="nav-item">
							<a class="nav-link" href="#request.home#grp.cfm?id=#request.usr.id#&grpid=#actIds.grpid#">#act.grpname#</a>
						</li>
					</cfif>
					<cfif !findNoCase('/grp',request.dir) and !findNoCase('/cat',request.dir)>
						<li class="nav-item">
							<a class="nav-link" href="#cgi.script_name#?id=#request.usr.id#&actid=#form.actid#">#act.actname#</a>
						</li>
					</cfif>
					<cfif !findNoCase('/grp',request.dir) and len(act.catname)>
						<li class="nav-item">
							<a class="nav-link" href="#request.home#cat.cfm?id=#request.usr.id#&catid=#actIds.catid#">#act.catname#</a>
						</li>
					</cfif>
				</cfif>
			</ul>
			<cfif StructKeyExists(request,'usr')>
				<ul class="navbar-nav ms-auto me-3">
					<li class="nav-item position-relative">
						<a id="firstname" class="nav-link" href="JavaScript:" role="button" data-bs-toggle="menu" data-bs-placement="bottom-end" aria-expanded="false">
							#request.usr.firstname#
						</a>
						<div class="menu">
							<button class="menu-item btn-link justify-content-start" formaction="#request.home#Profile/profile.cfm">Edit Profile</button>
							<button class="menu-item btn-link justify-content-start" formaction="#request.home#Profile/grade.cfm">Email Grade</button>
						</div>
					</li>
				</ul>
				<input hidden name="id" value="#request.usr.id#">
			<cfelse>
				<ul id="main-navbar" class="navbar-nav me-auto">
				</ul>
			</cfif>
			<cfif structKeyExists(form,'actid')>
				<input hidden name="actid" value="#form.actid#">
			</cfif>
		</form>
	</nav>
	<cfif isDefined('grade')>
		<cfif grade.earned lt 100>
			<cfset request.progress.color = "bg-primary">
		<cfelse>
			<cfset request.progress.color = "bg-success">
		</cfif>
		<cfif request.progress.bar>
			<row>
				<div class="col">
					<div class="progress">
						<div class="progress-bar #request.progress.color#" role="progressbar" 
							aria-valuenow="#grade.earned#"
							aria-valuemin="0" 
							aria-valuemax="100"
							style="width: #request.progress.width#%">
							#request.progress.pct#
						</div>
					</div>
				</div>
			</row>
		</cfif>
	</cfif>
</div>
</cfif>
</cfoutput>
<main class="<cfoutput>#request.container#</cfoutput>">
