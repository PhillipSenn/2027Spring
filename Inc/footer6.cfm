<cfscript>
if (isDefined('form.actid')) {
//	writeoutput('<h4>' & form.actid & '</h4>')
}
writeOutput('</main>' & chr(10))
param request.bootstrap = true;
if (request.bootstrap) {
	writeoutput('<script type="module" src="https://cdn.jsdelivr.net/npm/bootstrap@6.0.0-alpha.2/dist/js/bootstrap.bundle.js"></script>' & chr(10))
}
param request.jQueryUI = 'none';
if (request.jQueryUI != 'none') {
	writeoutput('<script src="https://code.jquery.com/ui/1.14.1/jquery-ui.js"></script>' & chr(10))
}
param request.footer = {};
param request.footer.js = true;
request.serverFile	= getFileFromPath(request.cgiName)
request.pgmDir		= ExpandPath(request.dir)
request.pgmName	= Left(request.serverFile,Len(request.serverFile)-4)
if (request.footer.js) {
	writeoutput('<script src="' & request.home & 'Inc/js/footer6.js"></script>' & chr(10))
}
//writeoutput('<h1>#request.pgmDir#</h1>')
//writeoutput('<h1>#request.pgmname#</h1>')
//writeoutput('<h1>#fileExists(request.pgmDir & request.pgmName & '.js')#</h1>')
param request.pageModule = false;
if (structKeyExists(request,'usr') AND fileExists(request.pgmDir & request.pgmName & '.js')) {
	jsInfo = getFileInfo(request.pgmDir & request.pgmName & '.js')
	jsVer = dateFormat(jsInfo.lastmodified, 'yyyymmdd') & timeFormat(jsInfo.lastmodified, 'HHmmss')
	if (request.pageModule) {
		writeoutput('<script type="module" src="' & request.pgmName & '.js?v=' & jsVer & '"></script>' & chr(10))
	} else {
		writeoutput('<script src="' & request.pgmName & '.js?v=' & jsVer & '"></script>' & chr(10))
	}
}
//writeOutput('<div hidden id="serverfile">' & request.serverFile & '</div>' & chr(10))
//if (isDefined('request.scriptname')) {
	//writeoutput('<div hidden id="scriptname">' & request.scriptname & '</div>')
//}
</cfscript>
</body>
</html>