// ---------------------------------------------------------------------------
// MS-Access relationships simulator
//
// The tables, fields, records, and expected relationships come from the
// data-model attribute written by the .cfm page. Everything the student does
// stays in the browser.
//
// Ribbon commands: { label, icon, color, action, arg, menu, when }
//   action  names an entry in accActions. Commands without one are disabled.
//   when    names an entry in accChecks that says whether it is available now.
//   icon    a Bootstrap Icons name, or "svg:name" for an entry in accSvgIcons.
// ---------------------------------------------------------------------------

var ACC_RED = '#a4373a'
var ACC_BLUE = '#2b6cb0'
var ACC_GOLD = '#c58b00'
var ACC_GREEN = '#2e7d32'
var ACC_PURPLE = '#7b4fa0'

var accSvgIcons = {
	table: '<rect x="1.5" y="2.5" width="13" height="11" fill="#fff" stroke="#555"/>' +
		'<rect x="1.5" y="2.5" width="13" height="3" fill="#c0504d" stroke="#555"/>' +
		'<path d="M1.5 9.5h13M6 5.5v8M10 5.5v8" stroke="#888"/>',
	key: '<circle cx="5" cy="5" r="3" fill="none" stroke="#c99700" stroke-width="2"/>' +
		'<path d="M7 7l6.5 6.5M10.5 10.5l-2 2M12.5 12.5l-1.8 1.8" stroke="#c99700" stroke-width="2" fill="none"/>',
	rel: '<rect x=".5" y="1.5" width="6" height="6" fill="#fff" stroke="#555"/><rect x=".5" y="1.5" width="6" height="2" fill="#2b6cb0"/>' +
		'<rect x="9.5" y="8.5" width="6" height="6" fill="#fff" stroke="#555"/><rect x="9.5" y="8.5" width="6" height="2" fill="#2b6cb0"/>' +
		'<path d="M6.5 5.5H8v7h1.5" fill="none" stroke="#c0504d" stroke-width="1.4"/>',
	editrel: '<rect x=".5" y="1.5" width="6" height="6" fill="#fff" stroke="#555"/><rect x=".5" y="1.5" width="6" height="2" fill="#2b6cb0"/>' +
		'<rect x="9.5" y="1.5" width="6" height="6" fill="#fff" stroke="#555"/><rect x="9.5" y="1.5" width="6" height="2" fill="#2b6cb0"/>' +
		'<path d="M6.5 5.5h3" stroke="#c0504d" stroke-width="1.4"/><path d="M5 15l1-3 6-6 2 2-6 6z" fill="#e8a317" stroke="#8a5a00" stroke-width=".7"/>',
	addtable: '<rect x="1.5" y="2.5" width="11" height="10" fill="#fff" stroke="#555"/><rect x="1.5" y="2.5" width="11" height="3" fill="#2b6cb0"/>' +
		'<path d="M1.5 9h11M6 5.5v7" stroke="#999"/><path d="M12.5 9v6.5M9.2 12.2h6.6" stroke="#2e7d32" stroke-width="2"/>',
	design: '<path d="M2 14V3l11 11z M5 11h3L5 8z" fill="#9cc3e6" fill-rule="evenodd" stroke="#2b6cb0"/>' +
		'<path d="M7 9l1-3 5.5-5.5 2 2L10 8z" fill="#e8a317" stroke="#8a5a00" stroke-width=".7"/>',
	clear: '<rect x="1.5" y="1.5" width="12" height="12" fill="#fff" stroke="#777" stroke-dasharray="2 1.5"/>' +
		'<path d="M8 8l7 7M15 8l-7 7" stroke="#d13438" stroke-width="2"/>',
	direct: '<rect x=".5" y="5" width="6" height="6" fill="#f3c0c2" stroke="#a4373a"/>' +
		'<rect x="10.5" y="1.5" width="5" height="5" fill="#fff" stroke="#555"/><rect x="10.5" y="9.5" width="5" height="5" fill="#fff" stroke="#555"/>' +
		'<path d="M6.5 8h2V4h2M8.5 8v4h2" fill="none" stroke="#2b6cb0" stroke-width="1.3"/>'
}

var accRibbon = [
	{ name: 'Home', groups: [
		{ name: 'Views', items: [
			{ label: 'View', icon: 'svg:table', menu: 'view', when: 'tableDoc' }
		] },
		{ name: 'Clipboard', items: [
			{ label: 'Paste', icon: 'clipboard-fill', color: ACC_GOLD },
			{ stack: [
				{ label: 'Cut', icon: 'scissors', color: ACC_BLUE },
				{ label: 'Copy', icon: 'copy' },
				{ label: 'Format Painter', icon: 'brush', color: ACC_GOLD }
			] }
		] },
		{ name: 'Sort & Filter', items: [
			{ label: 'Filter', icon: 'funnel-fill', color: ACC_BLUE },
			{ stack: [
				{ label: 'Ascending', icon: 'sort-alpha-down', color: ACC_BLUE, action: 'sortAsc', when: 'sheet' },
				{ label: 'Descending', icon: 'sort-alpha-down-alt', color: ACC_BLUE, action: 'sortDesc', when: 'sheet' },
				{ label: 'Remove Sort', icon: 'eraser', color: ACC_RED, action: 'sortNone', when: 'sorted' }
			] },
			{ stack: [
				{ label: 'Selection', icon: 'lightning-charge', color: ACC_GOLD },
				{ label: 'Advanced', icon: 'funnel' },
				{ label: 'Toggle Filter', icon: 'funnel-fill' }
			] }
		] },
		{ name: 'Records', items: [
			{ label: 'Refresh All', icon: 'arrow-repeat', color: ACC_BLUE, action: 'refresh', when: 'sheet' },
			{ stack: [
				{ label: 'New', icon: 'plus-square', color: ACC_GOLD, action: 'newRecord', when: 'canAdd' },
				{ label: 'Save', icon: 'save', color: ACC_PURPLE, action: 'save', when: 'editable' },
				{ label: 'Delete', icon: 'x-lg', color: ACC_RED }
			] },
			{ stack: [
				{ label: 'Totals', icon: 'calculator' },
				{ label: 'Spelling', icon: 'spellcheck', color: ACC_BLUE },
				{ label: 'More', icon: 'three-dots' }
			] }
		] },
		{ name: 'Find', items: [
			{ label: 'Find', icon: 'search', color: ACC_BLUE, action: 'find', when: 'sheet' },
			{ stack: [
				{ label: 'Replace', icon: 'arrow-left-right' },
				{ label: 'Go To', icon: 'arrow-right-square', color: ACC_BLUE, menu: 'goto', when: 'sheet' },
				{ label: 'Select', icon: 'check2-square', menu: 'select', when: 'sheet' }
			] }
		] },
		{ name: 'Text Formatting', items: [
			{ rows: [
				[{ label: 'Calibri', box: 120 }, { label: '11', box: 44 }],
				[{ icon: 'type-bold', tip: 'Bold' }, { icon: 'type-italic', tip: 'Italic' }, { icon: 'type-underline', tip: 'Underline' }, { icon: 'paint-bucket', tip: 'Background Color', color: ACC_GOLD }, { icon: 'fonts', tip: 'Font Color', color: ACC_RED }],
				[{ icon: 'text-left', tip: 'Align Left' }, { icon: 'text-center', tip: 'Center' }, { icon: 'text-right', tip: 'Align Right' }, { icon: 'grid-3x3', tip: 'Gridlines' }]
			] }
		] }
	] },
	{ name: 'Create', groups: [
		{ name: 'Templates', items: [{ label: 'Application Parts', icon: 'grid-1x2', color: ACC_BLUE }] },
		{ name: 'Tables', items: [
			{ label: 'Table', icon: 'svg:addtable' },
			{ label: 'Table Design', icon: 'svg:design' },
			{ label: 'SharePoint Lists', icon: 'share', color: ACC_BLUE }
		] },
		{ name: 'Queries', items: [
			{ label: 'Query Wizard', icon: 'magic', color: ACC_PURPLE },
			{ label: 'Query Design', icon: 'intersect', color: ACC_BLUE }
		] },
		{ name: 'Forms', items: [
			{ label: 'Form', icon: 'ui-checks', color: ACC_PURPLE },
			{ label: 'Form Design', icon: 'pencil-square', color: ACC_PURPLE },
			{ label: 'Blank Form', icon: 'window', color: ACC_PURPLE },
			{ stack: [
				{ label: 'Form Wizard', icon: 'magic' },
				{ label: 'Navigation', icon: 'signpost-split' },
				{ label: 'More Forms', icon: 'window-stack' }
			] }
		] },
		{ name: 'Reports', items: [
			{ label: 'Report', icon: 'file-earmark-bar-graph', color: ACC_GREEN },
			{ label: 'Report Design', icon: 'rulers', color: ACC_GREEN },
			{ label: 'Blank Report', icon: 'file-earmark', color: ACC_GREEN },
			{ stack: [
				{ label: 'Report Wizard', icon: 'magic' },
				{ label: 'Labels', icon: 'tags' }
			] }
		] },
		{ name: 'Macros & Code', items: [
			{ label: 'Macro', icon: 'lightning', color: ACC_GOLD },
			{ stack: [
				{ label: 'Module', icon: 'code-square' },
				{ label: 'Class Module', icon: 'boxes' },
				{ label: 'Visual Basic', icon: 'code-slash' }
			] }
		] }
	] },
	{ name: 'External Data', groups: [
		{ name: 'Import & Link', items: [
			{ label: 'Saved Imports', icon: 'box-arrow-in-down', color: ACC_BLUE },
			{ label: 'New Data Source', icon: 'database-add', color: ACC_BLUE },
			{ label: 'Linked Table Manager', icon: 'link-45deg', color: ACC_BLUE }
		] },
		{ name: 'Export', items: [
			{ label: 'Saved Exports', icon: 'box-arrow-up', color: ACC_GREEN },
			{ label: 'Excel', icon: 'file-earmark-excel', color: ACC_GREEN },
			{ stack: [
				{ label: 'Text File', icon: 'filetype-txt' },
				{ label: 'XML File', icon: 'filetype-xml' },
				{ label: 'PDF or XPS', icon: 'filetype-pdf', color: ACC_RED }
			] },
			{ stack: [
				{ label: 'Email', icon: 'envelope' },
				{ label: 'Access', icon: 'database', color: ACC_RED },
				{ label: 'Word Merge', icon: 'file-earmark-word', color: ACC_BLUE }
			] }
		] }
	] },
	{ name: 'Database Tools', groups: [
		{ name: 'Tools', items: [{ label: 'Compact and Repair Database', icon: 'tools', color: ACC_RED }] },
		{ name: 'Macro', items: [
			{ label: 'Visual Basic', icon: 'code-slash', color: ACC_PURPLE },
			{ label: 'Run Macro', icon: 'play-circle', color: ACC_RED }
		] },
		{ name: 'Relationships', items: [
			{ label: 'Relationships', icon: 'svg:rel', action: 'openRelationships' },
			{ label: 'Object Dependencies', icon: 'diagram-3', color: ACC_BLUE }
		] },
		{ name: 'Analyze', items: [
			{ label: 'Database Documenter', icon: 'journal-text', color: ACC_BLUE },
			{ stack: [
				{ label: 'Analyze Performance', icon: 'speedometer2' },
				{ label: 'Analyze Table', icon: 'table' }
			] }
		] },
		{ name: 'Move Data', items: [
			{ label: 'Access Database', icon: 'database', color: ACC_RED },
			{ label: 'SharePoint', icon: 'share', color: ACC_BLUE }
		] },
		{ name: 'Add-ins', items: [{ label: 'Add-ins', icon: 'puzzle', color: ACC_GREEN }] }
	] },
	{ name: 'Help', groups: [
		{ name: 'Help', items: [
			{ label: 'Help', icon: 'question-circle', color: ACC_BLUE, action: 'help' },
			{ label: 'Show Hints', icon: 'lightbulb', color: ACC_GOLD, action: 'toggleHints', when: 'hasPairs', on: 'hints' }
		] }
	] },
	{ name: 'Relationship Design', context: 'rel', groups: [
		{ name: 'Tools', items: [
			{ label: 'Edit Relationships', icon: 'svg:editrel', action: 'editRelationships', when: 'canRelate' },
			{ label: 'Clear Layout', icon: 'svg:clear', action: 'askClear', when: 'anyShown' }
		] },
		{ name: 'Relationships', items: [
			{ label: 'Hide Table', icon: 'eye-slash', color: ACC_BLUE, action: 'hideTable', when: 'tableSel' },
			{ label: 'Direct Relationships', icon: 'svg:direct', action: 'showDirect', when: 'tableSel' },
			{ label: 'All Relationships', icon: 'svg:rel', action: 'showAll', when: 'anyRel' }
		] },
		{ name: 'Close', items: [{ label: 'Close', icon: 'x-square-fill', color: '#d13438', action: 'closeDoc' }] }
	] },
	{ name: 'Table Design', context: 'design', groups: [
		{ name: 'Views', items: [{ label: 'View', icon: 'svg:table', menu: 'view', when: 'tableDoc' }] },
		{ name: 'Tools', items: [
			{ label: 'Primary Key', icon: 'svg:key' },
			{ label: 'Builder', icon: 'magic' },
			{ stack: [
				{ label: 'Insert Rows', icon: 'plus-square' },
				{ label: 'Delete Rows', icon: 'x-square' },
				{ label: 'Modify Lookups', icon: 'list-ul' }
			] }
		] },
		{ name: 'Show/Hide', items: [
			{ label: 'Property Sheet', icon: 'card-list' },
			{ label: 'Indexes', icon: 'lightning-charge' }
		] },
		{ name: 'Relationships', items: [
			{ label: 'Relationships', icon: 'svg:rel', action: 'openRelationships' },
			{ label: 'Object Dependencies', icon: 'diagram-3' }
		] }
	] }
]

var accFileMenu = [
	{ label: 'Info', icon: 'info-circle' },
	{ label: 'New', icon: 'file-earmark' },
	{ label: 'Open', icon: 'folder2-open' },
	'-',
	{ label: 'Save', icon: 'save', color: ACC_PURPLE, keys: 'Ctrl+S', action: 'save' },
	{ label: 'Save As', icon: 'pencil-square' },
	{ label: 'Print', icon: 'printer' },
	'-',
	{ label: 'Start Over', icon: 'arrow-counterclockwise', color: ACC_RED, action: 'askRestart' },
	{ label: 'Close', icon: 'x-square', action: 'closeAll', when: 'anyDoc' },
	{ label: 'Options', icon: 'gear' }
]

var accMenus = {
	view: [
		{ label: 'Datasheet View', icon: 'svg:table', action: 'setView', arg: 'sheet' },
		{ label: 'Design View', icon: 'svg:design', action: 'setView', arg: 'design' }
	],
	goto: [
		{ label: 'First', icon: 'skip-start-fill', action: 'goRecord', arg: 'first' },
		{ label: 'Previous', icon: 'caret-left-fill', action: 'goRecord', arg: 'prev' },
		{ label: 'Next', icon: 'caret-right-fill', action: 'goRecord', arg: 'next' },
		{ label: 'Last', icon: 'skip-end-fill', action: 'goRecord', arg: 'last' },
		{ label: 'New', icon: 'plus-square', color: ACC_GOLD, action: 'newRecord', when: 'canAdd' }
	],
	select: [
		{ label: 'Select', action: 'selectRecord' }
	]
}

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

var ACC_SVGNS = 'http://www.w3.org/2000/svg'
var ACC_TITLE_H = 24
var ACC_FIELD_H = 21
var ACC_STUB = 26

var acc = {
	root: document.getElementById('acc'),
	tables: [],
	byName: {},
	pairs: [], // expected relationships
	rels: [], // relationships the student created
	nextId: 1,
	docs: [],
	doc: null,
	ribbonTab: 'Relationship Design',
	selTable: null,
	selField: null,
	selRel: null,
	navSel: null,
	hints: false,
	tipClosed: false,
	menu: null,
	dialogs: [],
	drag: null,
	graded: false,
	creditQueue: [],
	savingCredit: false
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function accEl(tag, className, parent, text) {
	var el = document.createElement(tag)
	if (className) el.className = className
	if (text !== undefined) el.textContent = text
	if (parent) parent.appendChild(el)
	return el
}

function accSvg(tag, attrs, parent) {
	var el = document.createElementNS(ACC_SVGNS, tag)
	for (var name in attrs) el.setAttribute(name, attrs[name])
	if (parent) parent.appendChild(el)
	return el
}

function accButton(className, parent, text, handler) {
	var el = accEl('button', className, parent, text)
	el.type = 'button'
	if (handler) el.addEventListener('click', handler)
	return el
}

function accIconButton(className, parent, icon, label, handler) {
	var el = accButton(className, parent, undefined, handler)
	el.setAttribute('aria-label', label)
	el.title = label
	accIcon(icon, el)
	return el
}

function accIcon(name, parent, color) {
	var el
	if (name.indexOf('svg:') === 0) {
		el = accEl('span', 'acc-svg', parent)
		el.innerHTML = '<svg viewBox="0 0 16 16">' + accSvgIcons[name.substring(4)] + '</svg>'
	} else {
		el = accEl('i', 'bi bi-' + name, parent)
	}
	el.setAttribute('aria-hidden', 'true')
	if (color) el.style.color = color
	return el
}

function accClamp(v, lo, hi) {
	return Math.max(lo, Math.min(hi, v))
}

function accSame(a, b) {
	return a.t === b.t && a.f === b.f
}

function accSamePair(x, y) {
	return (accSame(x.one, y.one) && accSame(x.many, y.many)) || (accSame(x.one, y.many) && accSame(x.many, y.one))
}

function accFindPair(list, rel) {
	for (var i = 0; i < list.length; i++) {
		if (accSamePair(list[i], rel)) return list[i]
	}
	return null
}

function accRelType(rel) {
	if (!rel.one || !rel.many) return ''
	if (rel.one.f.pk && rel.many.f.pk) return 'One-To-One'
	if (rel.one.f.pk || rel.many.f.pk) return 'One-To-Many'
	return 'Indeterminate'
}

// Puts the primary key side on the left, as the "one" side.
function accOrient(a, b) {
	var rel = { one: a, many: b }
	var expected = accFindPair(acc.pairs, rel)
	if (expected) return { one: expected.one, many: expected.many }
	if (!a.f.pk && b.f.pk) return { one: b, many: a }
	return rel
}

function accNotice(text, isError) {
	acc.notice.textContent = text
	acc.notice.classList.toggle('error', !!isError)
	acc.notice.hidden = false
	clearTimeout(acc.noticeTimer)
	acc.noticeTimer = setTimeout(accHideNotice, isError ? 6000 : 3200)
}

function accHideNotice() {
	acc.notice.hidden = true
}

function accLoadModel() {
	var model = JSON.parse(acc.root.getAttribute('data-model') || '{}')
	acc.database = model.database || 'Database1'
	acc.home = model.home || '../'
	acc.error = model.error || ''
	var tables = model.tables || []
	for (var i = 0; i < tables.length; i++) {
		var t = tables[i]
		t.index = {}
		t.shown = false
		t.x = 0
		t.y = 0
		t.placed = false
		for (var j = 0; j < t.fields.length; j++) {
			t.fields[j].col = j
			t.index[t.fields[j].name.toLowerCase()] = t.fields[j]
		}
		acc.tables.push(t)
		acc.byName[t.name.toLowerCase()] = t
	}
	var pairs = model.pairs || []
	for (var p = 0; p < pairs.length; p++) {
		acc.pairs.push({ one: accEnd(pairs[p][0], pairs[p][1]), many: accEnd(pairs[p][2], pairs[p][3]), ansid: pairs[p][4] || 0 })
		if (pairs[p][4]) acc.graded = true
		// Relationships built on an earlier visit. Only the pair is saved.
		if (pairs[p][5]) {
			var pair = acc.pairs[acc.pairs.length - 1]
			acc.rels.push({ id: acc.nextId++, one: pair.one, many: pair.many, enforce: true, cascadeUpdate: true, cascadeDelete: true, join: 1 })
		}
	}
	// Students can type numbers into foreign key fields, and can edit and add
	// records in lookup tables such as curriculum. The changes last until the
	// page is reloaded, and Start Over puts the originals back.
	for (i = 0; i < acc.tables.length; i++) {
		t = acc.tables[i]
		t.original = []
		for (var r = 0; r < t.rows.length; r++) t.original.push(t.rows[r].slice())
		var lookup = accIsLookup(t)
		var any = false
		for (j = 0; j < t.fields.length; j++) {
			var f = t.fields[j]
			if (f.pk || f.type === 'AutoNumber') f.editable = false
			else if (lookup) f.editable = f.kind === 'text' || f.kind === 'number'
			else f.editable = f.kind === 'number' && (acc.pairs.length ? !!accPairFor(t, f) : f.name.indexOf('_') >= 0)
			if (f.editable) any = true
		}
		t.canAdd = lookup && any
		t.editable = any && (t.canAdd || t.rows.length > 0)
	}
}

// A table that others refer to, that refers to none itself, and whose
// primary key is filled in automatically.
function accIsLookup(t) {
	var referred = false
	for (var i = 0; i < acc.pairs.length; i++) {
		if (acc.pairs[i].many.t === t) return false
		if (acc.pairs[i].one.t === t) referred = true
	}
	if (!referred || acc.error || t.total > t.rows.length) return false
	for (i = 0; i < t.fields.length; i++) {
		if (t.fields[i].pk && t.fields[i].type !== 'AutoNumber') return false
	}
	return true
}

function accEnd(table, field) {
	var t = acc.byName[table.toLowerCase()]
	return { t: t, f: t.index[field.toLowerCase()] }
}

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

var accActions = {
	openRelationships: accOpenRelationships,
	editRelationships: accEditRelationships,
	askClear: accAskClear,
	hideTable: accHideSelected,
	showDirect: accShowDirect,
	showAll: accShowAll,
	closeDoc: accCloseCurrent,
	closeAll: accCloseAll,
	save: accSave,
	help: accHelp,
	toggleHints: accToggleHints,
	askRestart: accAskRestart,
	setView: accSetView,
	sortAsc: accSortAsc,
	sortDesc: accSortDesc,
	sortNone: accSortNone,
	refresh: accRefresh,
	find: accFind,
	goRecord: accGoRecord,
	newRecord: accGoNewRecord,
	selectRecord: accSelectRecord,
	editRel: accOpenEdit,
	deleteRel: accAskDelete,
	openTable: accOpenTable,
	designTable: accDesignTable,
	addTable: accAddTable,
	hideThis: accHideTable,
	fitTable: accFitTable
}

var accChecks = {
	tableDoc: function accIsTableDoc() { return !!acc.doc && !!acc.doc.table },
	sheet: function accIsSheet() { return !!acc.doc && acc.doc.kind === 'sheet' && acc.doc.rows.length > 0 },
	canAdd: function accCanAdd() { return !!acc.doc && acc.doc.kind === 'sheet' && acc.doc.table.canAdd },
	editable: function accIsEditable() { return !!acc.doc && acc.doc.kind === 'sheet' && acc.doc.table.editable },
	sorted: function accIsSorted() { return !!acc.doc && acc.doc.kind === 'sheet' && acc.doc.sortCol >= 0 },
	hasPairs: function accHasPairs() { return acc.pairs.length > 0 },
	canRelate: function accCanRelate() { return acc.tables.length > 1 },
	anyShown: function accAnyShown() { return accShown().length > 0 },
	tableSel: function accHasTableSel() { return !!acc.selTable },
	anyRel: function accAnyRel() { return acc.rels.length > 0 },
	anyDoc: function accAnyDoc() { return acc.docs.length > 0 }
}

function accShown() {
	return acc.tables.filter(accIsShown)
}

function accIsShown(t) {
	return t.shown
}

function accEnabled(cmd) {
	if (!cmd.action && !cmd.menu) return false
	return !cmd.when || accChecks[cmd.when]()
}

function accRun(cmd) {
	accCloseMenu()
	if (cmd.action && accEnabled(cmd)) accActions[cmd.action](cmd.arg)
}

function accCommandClick(event) {
	var button = event.currentTarget
	var cmd = button.cmd
	if (cmd.menu) {
		if (acc.menu && acc.menu.owner === button) {
			accCloseMenu()
			return
		}
		var box = button.getBoundingClientRect()
		accOpenMenu(accMenus[cmd.menu], box.left, box.bottom, button, event.detail === 0)
		return
	}
	accRun(cmd)
}

// ---------------------------------------------------------------------------
// Menus
// ---------------------------------------------------------------------------

function accCloseMenu() {
	if (!acc.menu) return
	if (acc.menu.owner) {
		acc.menu.owner.classList.remove('open')
		acc.menu.owner.setAttribute('aria-expanded', 'false')
	}
	acc.menu.remove()
	acc.menu = null
}

function accOpenMenu(entries, x, y, owner, focus) {
	accCloseMenu()
	var menu = accEl('div', 'acc-menu', acc.root)
	menu.setAttribute('role', 'menu')
	menu.owner = owner || null
	if (owner) {
		owner.classList.add('open')
		owner.setAttribute('aria-expanded', 'true')
	}
	for (var i = 0; i < entries.length; i++) {
		var entry = entries[i]
		if (entry === '-') {
			accEl('div', 'acc-menu-sep', menu).setAttribute('role', 'separator')
			continue
		}
		var item = accButton('acc-menu-item', menu, undefined, accCommandClick)
		item.setAttribute('role', 'menuitem')
		item.cmd = entry
		item.disabled = !accEnabled(entry)
		var iconBox = accEl('span', 'acc-menu-icon', item)
		if (entry.icon) accIcon(entry.icon, iconBox, entry.color)
		accEl('span', 'acc-menu-label', item, entry.label)
		if (entry.keys) accEl('span', 'acc-menu-keys', item, entry.keys)
	}
	acc.menu = menu
	menu.style.left = accClamp(x, 4, window.innerWidth - menu.offsetWidth - 4) + 'px'
	menu.style.top = accClamp(y, 4, window.innerHeight - menu.offsetHeight - 4) + 'px'
	if (focus) {
		var first = menu.querySelector('button:not(:disabled)')
		if (first) first.focus()
	}
}

function accMenuKey(event) {
	var items = Array.prototype.slice.call(acc.menu.querySelectorAll('button:not(:disabled)'))
	var at = items.indexOf(document.activeElement)
	if (event.key === 'Escape' || event.key === 'Tab') {
		var owner = acc.menu.owner
		accCloseMenu()
		if (owner) owner.focus()
	} else if (items.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
		var step = event.key === 'ArrowDown' ? 1 : -1
		if (at < 0 && step < 0) at = 0
		items[(at + step + items.length) % items.length].focus()
	} else {
		return false
	}
	event.preventDefault()
	return true
}

// ---------------------------------------------------------------------------
// Title bar and ribbon
// ---------------------------------------------------------------------------

function accBuildHeader() {
	var bar = accEl('div', 'acc-titlebar', acc.root)
	accEl('span', 'acc-logo', bar, 'A').setAttribute('aria-hidden', 'true')
	accIconButton('acc-quick', bar, 'save', 'Save', accSave)
	accIconButton('acc-quick', bar, 'arrow-counterclockwise', 'Undo').disabled = true
	accIconButton('acc-quick', bar, 'arrow-clockwise', 'Redo').disabled = true
	accEl('div', 'acc-caption', bar, acc.database + ' : Database- ' + acc.database + '.accdb (Access 2007 - 2016 file format) - Access')
	var win = accEl('span', 'acc-winbtns', bar)
	accIcon('dash-lg', accEl('span', '', win))
	accIcon('square', accEl('span', '', win))
	var close = accEl('a', 'acc-close', win)
	close.href = acc.home
	close.title = 'Close Access'
	close.setAttribute('aria-label', 'Close Access')
	accIcon('x-lg', close)

	var tabbar = accEl('div', 'acc-tabbar', acc.root)
	acc.tabList = accEl('div', 'acc-tabs', tabbar)
	acc.tabList.setAttribute('role', 'tablist')
	var tell = accButton('acc-tell', tabbar, undefined, accHelp)
	tell.setAttribute('aria-label', 'Tell me what you want to do')
	accIcon('lightbulb', tell)
	accEl('span', '', tell, 'Tell me what you want to do')
	acc.hintBtn = accButton('acc-hints', tabbar, undefined, accToggleHints)
	accIcon('lightbulb-fill', acc.hintBtn)
	accEl('span', '', acc.hintBtn, 'Show Hints')
	acc.hintBtn.hidden = !acc.pairs.length

	var frame = accEl('div', 'acc-ribbon-frame', acc.root)
	acc.ribbon = accEl('div', 'acc-ribbon', frame)
	acc.ribbon.setAttribute('role', 'tabpanel')
	acc.ribbon.addEventListener('scroll', accUpdateScroll)
	acc.scrollL = accIconButton('acc-ribbon-scroll left', frame, 'chevron-left', 'Scroll ribbon left', accScrollRibbon)
	acc.scrollL.dir = -1
	acc.scrollR = accIconButton('acc-ribbon-scroll right', frame, 'chevron-right', 'Scroll ribbon right', accScrollRibbon)
	acc.scrollR.dir = 1
}

function accScrollRibbon(event) {
	acc.ribbon.scrollBy({ left: event.currentTarget.dir * acc.ribbon.clientWidth * 0.6, behavior: 'smooth' })
}

function accUpdateScroll() {
	var r = acc.ribbon
	acc.scrollL.hidden = r.scrollLeft <= 1
	acc.scrollR.hidden = r.scrollLeft + r.clientWidth >= r.scrollWidth - 1
}

function accFileClick(event) {
	var button = event.currentTarget
	if (acc.menu && acc.menu.owner === button) {
		accCloseMenu()
		return
	}
	var box = button.getBoundingClientRect()
	accOpenMenu(accFileMenu, box.left, box.bottom, button, event.detail === 0)
}

function accTabClick(event) {
	accCloseMenu()
	accShowRibbon(event.currentTarget.textContent)
}

function accShowRibbon(name) {
	var keep = name === acc.ribbonTab ? acc.ribbon.scrollLeft : 0
	acc.ribbonTab = name
	acc.tabList.textContent = ''
	var file = accButton('acc-tab file', acc.tabList, 'File', accFileClick)
	file.setAttribute('aria-haspopup', 'menu')
	var current = accRibbon[0]
	for (var i = 0; i < accRibbon.length; i++) {
		var tab = accRibbon[i]
		if (tab.context && (!acc.doc || acc.doc.kind !== tab.context)) continue
		if (tab.name === name) current = tab
		var button = accButton('acc-tab' + (tab.context ? ' context' : ''), acc.tabList, tab.name, accTabClick)
		button.setAttribute('role', 'tab')
	}
	acc.ribbonTab = current.name
	var buttons = acc.tabList.querySelectorAll('[role=tab]')
	for (var b = 0; b < buttons.length; b++) {
		var active = buttons[b].textContent === current.name
		buttons[b].classList.toggle('active', active)
		buttons[b].setAttribute('aria-selected', active ? 'true' : 'false')
	}

	acc.ribbon.textContent = ''
	acc.commands = []
	for (var g = 0; g < current.groups.length; g++) {
		var group = accEl('div', 'acc-group', acc.ribbon)
		group.setAttribute('role', 'group')
		group.setAttribute('aria-label', current.groups[g].name)
		var body = accEl('div', 'acc-group-body', group)
		var items = current.groups[g].items
		for (var k = 0; k < items.length; k++) accBuildItem(items[k], body)
		accEl('div', 'acc-group-name', group, current.groups[g].name)
	}
	acc.ribbon.scrollLeft = keep
	accUpdateCommands()
	accUpdateScroll()
}

function accBuildItem(item, parent) {
	var i, j
	if (item.stack) {
		var stack = accEl('div', 'acc-stack', parent)
		for (i = 0; i < item.stack.length; i++) accBuildCommand(item.stack[i], stack, false)
	} else if (item.rows) {
		var rows = accEl('div', 'acc-stack', parent)
		for (i = 0; i < item.rows.length; i++) {
			var row = accEl('div', 'acc-row', rows)
			for (j = 0; j < item.rows[i].length; j++) accBuildCommand(item.rows[i][j], row, false)
		}
	} else {
		accBuildCommand(item, parent, true)
	}
}

function accBuildCommand(cmd, parent, large) {
	var button = accButton('acc-cmd ' + (large ? 'acc-large' : 'acc-small'), parent, undefined, accCommandClick)
	button.cmd = cmd
	if (large) {
		accIcon(cmd.icon, accEl('span', 'acc-large-icon', button), cmd.color)
		var label = accEl('span', 'acc-large-label', button, cmd.label)
		if (cmd.menu) accIcon('chevron-down', label).classList.add('acc-caret')
	} else {
		if (cmd.icon) accIcon(cmd.icon, button, cmd.color)
		if (cmd.label) accEl('span', '', button, cmd.label)
		if (cmd.tip) button.setAttribute('aria-label', cmd.tip)
		if (cmd.box) {
			button.classList.add('box')
			button.style.width = cmd.box + 'px'
		}
		if (cmd.menu || cmd.box) accIcon('chevron-down', button).classList.add('acc-caret')
	}
	if (cmd.menu) button.setAttribute('aria-haspopup', 'menu')
	acc.commands.push(button)
}

function accUpdateCommands() {
	for (var i = 0; i < acc.commands.length; i++) {
		var button = acc.commands[i]
		button.disabled = !accEnabled(button.cmd)
		if (button.cmd.on) {
			button.classList.toggle('on', !!acc[button.cmd.on])
			button.setAttribute('aria-pressed', acc[button.cmd.on] ? 'true' : 'false')
		}
	}
	acc.hintBtn.classList.toggle('on', acc.hints)
	acc.hintBtn.setAttribute('aria-pressed', acc.hints ? 'true' : 'false')
}

// ---------------------------------------------------------------------------
// Navigation pane
// ---------------------------------------------------------------------------

function accBuildWork() {
	var work = accEl('div', 'acc-work', acc.root)
	acc.nav = accEl('div', 'acc-nav', work)
	acc.nav.setAttribute('role', 'navigation')
	acc.nav.setAttribute('aria-label', 'Navigation Pane')
	var head = accEl('div', 'acc-pane-head', acc.nav)
	accEl('span', 'acc-pane-title', head, 'All Access Objects')
	acc.navToggle = accIconButton('acc-iconbtn', head, 'chevron-double-left', 'Close Navigation Pane', accToggleNav)
	accButton('acc-nav-strip', acc.nav, 'Navigation Pane', accToggleNav)
	acc.navSearch = accEl('input', 'acc-nav-search', acc.nav)
	acc.navSearch.type = 'search'
	acc.navSearch.placeholder = 'Search...'
	acc.navSearch.setAttribute('aria-label', 'Search tables')
	acc.navSearch.addEventListener('input', accFilterNav)
	var group = accButton('acc-nav-group', acc.nav, undefined, accToggleNavGroup)
	accEl('span', '', group, 'Tables')
	acc.navGroupIcon = accIcon('chevron-double-up', group)
	group.setAttribute('aria-expanded', 'true')
	acc.navList = accEl('div', 'acc-nav-list', acc.nav)
	for (var i = 0; i < acc.tables.length; i++) {
		var t = acc.tables[i]
		t.navItem = accListItem(acc.navList, t)
	}
	acc.navEmpty = accEl('div', 'acc-nav-empty', acc.navList, 'No matching tables.')
	acc.navEmpty.hidden = acc.tables.length > 0

	var docs = accEl('div', 'acc-docs', work)
	acc.docTabs = accEl('div', 'acc-doctabs', docs)
	acc.docTabs.setAttribute('role', 'tablist')
	acc.docBody = accEl('div', 'acc-docbody', docs)
	acc.blank = accEl('div', 'acc-doc', acc.docBody)
	acc.blank.style.background = 'transparent'
	var blank = accEl('div', 'acc-blank', acc.blank)
	if (acc.tables.length) {
		accEl('p', '', blank, 'Double-click a table in the Navigation Pane to open it, or open the Relationships window.')
		accButton('acc-btn primary', blank, 'Open Relationships', accOpenRelationships)
	} else {
		accEl('p', '', blank, acc.error || 'There are no tables in this database.')
	}

	var status = accEl('div', 'acc-status', acc.root)
	acc.statusText = accEl('span', 'acc-status-text', status)
	acc.statusText.setAttribute('aria-live', 'polite')
	acc.statusRight = accEl('span', 'acc-status-right', status)

	acc.notice = accEl('div', 'acc-notice', acc.root)
	acc.notice.setAttribute('role', 'status')
	acc.notice.hidden = true
}

function accListItem(parent, t) {
	var item = accButton('acc-nav-item', parent)
	item.table = t
	accIcon('svg:table', item)
	accEl('span', '', item, t.name)
	item.addEventListener('pointerdown', accListDown)
	item.addEventListener('click', accListClick)
	item.addEventListener('dblclick', accListOpen)
	item.addEventListener('keydown', accListKey)
	item.addEventListener('contextmenu', accListMenu)
	return item
}

function accSetNav(open) {
	acc.nav.classList.toggle('closed', !open)
	acc.navToggle.firstChild.className = 'bi bi-chevron-double-' + (open ? 'left' : 'right')
	var label = (open ? 'Close' : 'Open') + ' Navigation Pane'
	acc.navToggle.setAttribute('aria-label', label)
	acc.navToggle.title = label
}

function accToggleNav() {
	accSetNav(acc.nav.classList.contains('closed'))
}

function accSetNavGroup(open) {
	acc.navList.hidden = !open
	acc.navGroupIcon.className = 'bi bi-chevron-double-' + (open ? 'up' : 'down')
	acc.navGroupIcon.parentNode.setAttribute('aria-expanded', open ? 'true' : 'false')
}

function accToggleNavGroup() {
	accSetNavGroup(acc.navList.hidden)
}

function accFilterNav() {
	var text = acc.navSearch.value.trim().toLowerCase()
	var found = 0
	for (var i = 0; i < acc.tables.length; i++) {
		var t = acc.tables[i]
		t.navItem.hidden = t.name.toLowerCase().indexOf(text) < 0
		if (!t.navItem.hidden) found++
	}
	acc.navEmpty.hidden = found > 0
}

function accSelectListItem(item) {
	var items = item.parentNode.querySelectorAll('.acc-nav-item')
	for (var i = 0; i < items.length; i++) items[i].classList.toggle('sel', items[i] === item)
	acc.navSel = item.table
}

function accListClick(event) {
	accSelectListItem(event.currentTarget)
}

function accListOpen(event) {
	accOpenTable(event.currentTarget.table)
}

function accListKey(event) {
	if (event.key !== 'Enter') return
	event.preventDefault()
	accSelectListItem(event.currentTarget)
	accListOpen(event)
}

function accListMenu(event) {
	event.preventDefault()
	var item = event.currentTarget
	var t = item.table
	accSelectListItem(item)
	accOpenMenu([
		{ label: 'Open', icon: 'svg:table', action: 'openTable', arg: t },
		{ label: 'Design View', icon: 'svg:design', action: 'designTable', arg: t },
		{ label: 'Add to Relationships', icon: 'svg:rel', action: 'addTable', arg: t },
		'-',
		{ label: 'Import' }, { label: 'Export' }, '-', { label: 'Rename' }, { label: 'Delete' }, { label: 'Table Properties' }
	], event.clientX, event.clientY)
}

// ---------------------------------------------------------------------------
// Document tabs
// ---------------------------------------------------------------------------

function accFindDoc(id) {
	for (var i = 0; i < acc.docs.length; i++) {
		if (acc.docs[i].id === id) return acc.docs[i]
	}
	return null
}

function accNewDoc(id, kind, title, el) {
	var doc = { id: id, kind: kind, title: title, el: el }
	doc.tab = accEl('div', 'acc-doctab', acc.docTabs)
	doc.tab.doc = doc
	doc.tab.tabIndex = 0
	doc.tab.setAttribute('role', 'tab')
	doc.tab.addEventListener('click', accDocTabClick)
	doc.tab.addEventListener('keydown', accDocTabKey)
	doc.tab.addEventListener('contextmenu', accDocTabMenu)
	doc.iconBox = accEl('span', '', doc.tab)
	accEl('span', '', doc.tab, title)
	var close = accIconButton('acc-iconbtn', doc.tab, 'x-lg', 'Close ' + title, accDocCloseClick)
	close.doc = doc
	if (!el.parentNode) acc.docBody.appendChild(el)
	acc.docs.push(doc)
	return doc
}

function accDocIcon(doc) {
	return { rel: 'svg:rel', sheet: 'svg:table', design: 'svg:design' }[doc.kind]
}

function accActivate(doc) {
	accCommitCell()
	accCloseMenu()
	acc.doc = doc
	for (var i = 0; i < acc.docs.length; i++) {
		var d = acc.docs[i]
		d.el.hidden = d !== doc
		d.tab.classList.toggle('active', d === doc)
		d.tab.setAttribute('aria-selected', d === doc ? 'true' : 'false')
		d.iconBox.textContent = ''
		accIcon(accDocIcon(d), d.iconBox)
	}
	acc.blank.hidden = !!doc
	var tab = 'Home'
	if (doc && doc.kind === 'rel') tab = 'Relationship Design'
	if (doc && doc.kind === 'design') tab = 'Table Design'
	if (!doc) tab = 'Database Tools'
	accShowRibbon(tab)
	if (doc && doc.kind === 'rel') accDrawLines()
	accUpdateStatus()
}

function accDocTabClick(event) {
	if (event.currentTarget.doc !== acc.doc) accActivate(event.currentTarget.doc)
}

function accDocTabKey(event) {
	if (event.target !== event.currentTarget) return
	if (event.key === 'Enter' || event.key === ' ') {
		event.preventDefault()
		accActivate(event.currentTarget.doc)
	}
}

function accDocTabMenu(event) {
	event.preventDefault()
	accActivate(event.currentTarget.doc)
	accOpenMenu([
		{ label: 'Save', icon: 'save', color: ACC_PURPLE, action: 'save' },
		{ label: 'Close', icon: 'x-lg', action: 'closeDoc' },
		{ label: 'Close All', action: 'closeAll' }
	], event.clientX, event.clientY)
}

function accDocCloseClick(event) {
	event.stopPropagation()
	accCloseDoc(event.currentTarget.doc)
}

function accCloseDoc(doc) {
	var at = acc.docs.indexOf(doc)
	if (at < 0) return
	accCommitCell()
	acc.docs.splice(at, 1)
	doc.tab.remove()
	if (doc.kind === 'rel') doc.el.hidden = true
	else doc.el.remove()
	if (acc.doc === doc) accActivate(acc.docs[Math.min(at, acc.docs.length - 1)] || null)
	else accUpdateCommands()
}

function accCloseCurrent() {
	if (acc.doc) accCloseDoc(acc.doc)
}

function accCloseAll() {
	while (acc.docs.length) accCloseDoc(acc.docs[acc.docs.length - 1])
}

function accOpenRelationships() {
	if (!acc.tables.length) return
	var doc = accFindDoc('rel') || accNewDoc('rel', 'rel', 'Relationships', acc.relDoc)
	accActivate(doc)
	if (!acc.laidOut) {
		acc.laidOut = true
		accLayout()
	}
}

function accUpdateStatus() {
	var doc = acc.doc
	var text = 'Ready'
	acc.statusRight.textContent = ''
	if (doc && doc.kind === 'rel') {
		text = 'Ready. F1 = Help.'
		if (acc.selRel) text = accDescribe(acc.selRel)
		var count = acc.pairs.length
			? accCountDone() + ' of ' + acc.pairs.length + ' relationships created'
			: acc.rels.length + (acc.rels.length === 1 ? ' relationship' : ' relationships')
		accEl('span', '', acc.statusRight, count)
	} else if (doc && doc.table) {
		text = doc.kind === 'sheet' ? 'Datasheet View' + (doc.table.editable ? '' : ' (read-only)') : 'Design view. F1 = Help.'
		accViewButton('sheet', 'svg:table', 'Datasheet View')
		accViewButton('design', 'svg:design', 'Design View')
	}
	acc.statusText.textContent = text
}

function accViewButton(kind, icon, label) {
	var button = accIconButton('acc-iconbtn' + (acc.doc.kind === kind ? ' on' : ''), acc.statusRight, icon, label, accCommandClick)
	button.cmd = { action: 'setView', arg: kind }
}

function accDescribe(rel) {
	return rel.one.t.name + '.' + rel.one.f.name + ' to ' + rel.many.t.name + '.' + rel.many.f.name +
		' (' + accRelType(rel) + (rel.enforce ? ', referential integrity enforced' : '') + ')'
}

function accCountDone() {
	var n = 0
	for (var i = 0; i < acc.pairs.length; i++) {
		if (accFindPair(acc.rels, acc.pairs[i])) n++
	}
	return n
}

// ---------------------------------------------------------------------------
// Relationships window
// ---------------------------------------------------------------------------

function accBuildRelDoc() {
	acc.relDoc = accEl('div', 'acc-doc', acc.docBody)
	acc.relDoc.hidden = true
	acc.tip = accEl('div', 'acc-tip', acc.relDoc)
	acc.tipIcon = accIcon('info-circle-fill', acc.tip)
	acc.tipText = accEl('span', 'acc-tip-text', acc.tip)
	acc.tipText.setAttribute('aria-live', 'polite')
	accIconButton('acc-iconbtn', acc.tip, 'x-lg', 'Dismiss', accCloseTip)

	var main = accEl('div', 'acc-relmain', acc.relDoc)
	acc.scroller = accEl('div', 'acc-scroller', main)
	acc.scroller.tabIndex = -1
	acc.canvas = accEl('div', 'acc-canvas', acc.scroller)
	acc.lines = accSvg('svg', { 'class': 'acc-lines' }, acc.canvas)
	acc.joinLayer = accSvg('g', {}, acc.lines)
	acc.rubber = accSvg('path', { 'class': 'acc-rubber' }, acc.lines)
	acc.empty = accEl('div', 'acc-empty', acc.canvas, 'There are no tables in the Relationships window. Drag a table here from the Navigation Pane.')
	acc.scroller.addEventListener('pointerdown', accCanvasDown)
	acc.scroller.addEventListener('dblclick', accCanvasDblClick)
	acc.scroller.addEventListener('contextmenu', accCanvasMenu)
	acc.scroller.addEventListener('keydown', accCanvasKey)

	for (var i = 0; i < acc.tables.length; i++) accBuildTable(acc.tables[i])
}

function accBuildTable(t) {
	t.el = accEl('div', 'acc-table', acc.canvas)
	t.el.table = t
	t.el.hidden = true
	t.el.setAttribute('role', 'group')
	t.el.setAttribute('aria-label', t.name + ' table')
	t.title = accEl('div', 'acc-table-title', t.el, t.name)
	t.title.tabIndex = 0
	t.title.setAttribute('aria-label', 'Move ' + t.name + ' table')
	t.list = accEl('div', 'acc-fields', t.el)
	t.list.addEventListener('scroll', accDrawLines)
	for (var i = 0; i < t.fields.length; i++) {
		var f = t.fields[i]
		f.el = accEl('div', 'acc-field', t.list)
		f.el.end = { t: t, f: f }
		f.el.tabIndex = 0
		f.el.setAttribute('role', 'button')
		f.el.setAttribute('aria-label', f.name + (f.pk ? ' (primary key)' : ''))
		var key = accEl('span', 'acc-key', f.el)
		if (f.pk) accIcon('svg:key', key)
		accEl('span', '', f.el, f.name)
	}
	accEl('div', 'acc-grip', t.el)
}

function accNaturalSize(t) {
	var hidden = t.el.hidden
	t.el.hidden = false
	t.el.style.width = 'auto'
	t.el.style.height = 'auto'
	var w = Math.max(160, Math.ceil(t.el.offsetWidth) + 16)
	t.el.hidden = hidden
	return { w: w, h: ACC_TITLE_H + 4 + Math.min(t.fields.length, 14) * ACC_FIELD_H + 16 }
}

function accPlace(t) {
	t.el.style.left = t.x + 'px'
	t.el.style.top = t.y + 'px'
	t.el.style.width = t.w + 'px'
	t.el.style.height = t.h + 'px'
}

function accFitCanvas() {
	var right = 0, bottom = 0
	var shown = accShown()
	for (var i = 0; i < shown.length; i++) {
		right = Math.max(right, shown[i].x + shown[i].w + 10)
		bottom = Math.max(bottom, shown[i].y + shown[i].h + 20)
	}
	acc.canvas.style.width = right > acc.scroller.clientWidth ? right + 'px' : ''
	acc.canvas.style.height = bottom > acc.scroller.clientHeight ? bottom + 'px' : ''
	acc.empty.hidden = shown.length > 0
}

// Arranges the tables so related ones sit side by side. Primary tables go
// to the left of the tables that refer to them. A single table that refers
// to several others is placed in the middle.
function accLayout() {
	var i, t
	var depth = {}
	var children = []
	for (i = 0; i < acc.tables.length; i++) {
		t = acc.tables[i]
		var size = accNaturalSize(t)
		t.w = size.w
		t.h = size.h
		t.shown = true
		t.placed = true
		t.el.hidden = false
		depth[t.name] = 0
	}
	for (var pass = 0; pass < acc.tables.length; pass++) {
		for (i = 0; i < acc.pairs.length; i++) {
			var p = acc.pairs[i]
			depth[p.many.t.name] = Math.min(acc.tables.length, Math.max(depth[p.many.t.name], depth[p.one.t.name] + 1))
		}
	}
	for (i = 0; i < acc.tables.length; i++) {
		if (depth[acc.tables[i].name] > 0) children.push(acc.tables[i])
	}

	var columns = []
	var parents = acc.tables.filter(accIsParent)
	if (children.length === 1 && parents.length >= 2) {
		columns = [[], [children[0]], []]
		for (i = 0; i < parents.length; i++) columns[i % 2 ? 2 : 0].push(parents[i])
		for (i = 0; i < acc.tables.length; i++) {
			t = acc.tables[i]
			if (t !== children[0] && parents.indexOf(t) < 0) columns[0].push(t)
		}
	} else if (!acc.pairs.length) {
		for (i = 0; i < acc.tables.length; i++) {
			var c = i % 4
			if (!columns[c]) columns[c] = []
			columns[c].push(acc.tables[i])
		}
	} else {
		for (i = 0; i < acc.tables.length; i++) {
			t = acc.tables[i]
			if (!columns[depth[t.name]]) columns[depth[t.name]] = []
			columns[depth[t.name]].push(t)
		}
		columns = columns.filter(Boolean)
	}

	var widths = [], heights = [], total = 0, tallest = 0
	for (i = 0; i < columns.length; i++) {
		widths[i] = 0
		heights[i] = 0
		for (var k = 0; k < columns[i].length; k++) {
			widths[i] = Math.max(widths[i], columns[i][k].w)
			heights[i] += columns[i][k].h + (k ? 40 : 0)
		}
		total += widths[i]
		tallest = Math.max(tallest, heights[i])
	}
	var viewW = acc.scroller.clientWidth
	var viewH = acc.scroller.clientHeight
	if (total + 70 * (columns.length - 1) + 40 > viewW && viewW < 600) {
		// Narrow screens get one column, with the join lines down the right side.
		var stack = [].concat.apply([], columns)
		var stackY = 20
		for (i = 0; i < stack.length; i++) {
			stack[i].x = 20
			stack[i].y = stackY
			stackY += stack[i].h + 30
			accPlace(stack[i])
		}
		accChanged()
		return
	}
	var gap = accClamp((viewW - total - 60) / Math.max(1, columns.length - 1), 70, 150)
	var x = Math.max(20, Math.round((viewW - total - gap * (columns.length - 1)) / 2))
	var top = accClamp(Math.round((viewH - tallest) / 3), 30, 120)
	for (i = 0; i < columns.length; i++) {
		var y = top + Math.round((tallest - heights[i]) / 2)
		for (var m = 0; m < columns[i].length; m++) {
			t = columns[i][m]
			t.x = Math.round(x)
			t.y = y
			y += t.h + 40
			accPlace(t)
		}
		x += widths[i] + gap
	}
	accChanged()
}

function accIsParent(t) {
	for (var i = 0; i < acc.pairs.length; i++) {
		if (acc.pairs[i].one.t === t) return true
	}
	return false
}

// Finds an open spot for a table added to the layout.
function accFreeSpot(t) {
	var viewW = Math.max(acc.scroller.clientWidth, t.w + 60)
	var shown = accShown()
	for (var y = 30; y < 3000; y += 20) {
		for (var x = 40; x + t.w + 20 <= viewW || x === 40; x += 20) {
			var free = true
			for (var i = 0; i < shown.length && free; i++) {
				var o = shown[i]
				if (o !== t && x < o.x + o.w + 80 && x + t.w + 80 > o.x && y < o.y + o.h + 30 && y + t.h + 30 > o.y) free = false
			}
			if (free) {
				t.x = x
				t.y = y
				return
			}
		}
	}
}

function accShowTable(t, x, y) {
	if (!t.w) {
		var size = accNaturalSize(t)
		t.w = size.w
		t.h = size.h
	}
	if (x !== undefined) {
		t.x = Math.max(0, Math.round(x))
		t.y = Math.max(0, Math.round(y))
	} else if (!t.placed) {
		accFreeSpot(t)
	}
	t.placed = true
	t.shown = true
	t.el.hidden = false
	accPlace(t)
}

function accAddTable(t) {
	accOpenRelationships()
	if (t.shown) accNotice('The ' + t.name + ' table is already in the Relationships window.')
	accShowTable(t)
	accSelect(t)
	accChanged()
}

function accHideTable(t) {
	t.shown = false
	t.el.hidden = true
	if (acc.selTable === t) accSelect(null)
	accChanged()
}

function accHideSelected() {
	if (acc.selTable) accHideTable(acc.selTable)
}

function accFitTable(t) {
	var size = accNaturalSize(t)
	t.w = size.w
	t.h = size.h
	accPlace(t)
	accChanged()
}

function accShowAll() {
	for (var i = 0; i < acc.rels.length; i++) {
		accShowTable(acc.rels[i].one.t)
		accShowTable(acc.rels[i].many.t)
	}
	accChanged()
}

function accShowDirect() {
	var found = false
	for (var i = 0; i < acc.rels.length; i++) {
		var r = acc.rels[i]
		if (r.one.t !== acc.selTable && r.many.t !== acc.selTable) continue
		found = true
		accShowTable(r.one.t)
		accShowTable(r.many.t)
	}
	if (!found) accNotice('The ' + acc.selTable.name + ' table has no relationships yet.')
	accChanged()
}

function accAskClear() {
	accConfirm('Are you sure you want to clear the layout of the Relationships window?',
		'This hides the tables. The relationships you created are kept, and All Relationships brings them back.', accClearLayout)
}

function accClearLayout() {
	for (var i = 0; i < acc.tables.length; i++) {
		acc.tables[i].shown = false
		acc.tables[i].el.hidden = true
	}
	accSelect(null)
	// Tables come back from the Navigation Pane, so make sure it is showing.
	accSetNav(true)
	accSetNavGroup(true)
	acc.navSearch.value = ''
	accFilterNav()
	accChanged()
}

function accSelect(t, f, rel) {
	acc.selTable = t || null
	acc.selField = f || null
	acc.selRel = rel || null
	for (var i = 0; i < acc.tables.length; i++) {
		var table = acc.tables[i]
		table.el.classList.toggle('sel', table === t)
		table.el.style.zIndex = table === t ? 2 : 1
		for (var j = 0; j < table.fields.length; j++) table.fields[j].el.classList.toggle('sel', table.fields[j] === f)
	}
	var groups = acc.joinLayer.children
	for (var g = 0; g < groups.length; g++) groups[g].classList.toggle('sel', groups[g].rel === rel)
	accUpdateCommands()
	accUpdateStatus()
}

function accChanged() {
	accFitCanvas()
	accDrawLines()
	accUpdateTip()
	accUpdateCommands()
	accUpdateStatus()
}

// Join lines ------------------------------------------------------------------

function accFieldY(end) {
	var t = end.t
	var y = ACC_TITLE_H + 1 + end.f.col * ACC_FIELD_H + ACC_FIELD_H / 2 - t.list.scrollTop
	return t.y + 1 + accClamp(y, ACC_TITLE_H + 4, t.h - 6)
}

function accDrawLines() {
	acc.joinLayer.textContent = ''
	for (var i = 0; i < acc.rels.length; i++) {
		var r = acc.rels[i]
		if (r.one.t.shown && r.many.t.shown) accDrawLine(r)
	}
}

function accDrawLine(r) {
	var a = r.one.t, b = r.many.t
	var ay = accFieldY(r.one), by = accFieldY(r.many)
	var ad, bd, ax, bx
	var stub = ACC_STUB
	var space = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w))
	if (space >= 40) {
		ad = b.x > a.x ? 1 : -1
		bd = -ad
		stub = Math.min(ACC_STUB, space / 2 - 4)
	} else {
		ad = bd = 1
	}
	ax = ad > 0 ? a.x + a.w : a.x
	bx = bd > 0 ? b.x + b.w : b.x
	var a2 = ax + ad * stub, b2 = bx + bd * stub
	if (ad === bd) a2 = b2 = Math.max(ax, bx) + stub

	// The 1 and infinity symbols are always drawn, whatever the checkbox says.
	var g = accSvg('g', { 'class': 'acc-join enforced' + (r === acc.selRel ? ' sel' : '') }, acc.joinLayer)
	g.rel = r
	accSvg('path', { d: 'M' + a2 + ' ' + ay + 'L' + b2 + ' ' + by }, g)
	accSvg('path', { 'class': 'stub', d: 'M' + ax + ' ' + ay + 'H' + a2 }, g)
	accSvg('path', { 'class': 'stub', d: 'M' + bx + ' ' + by + 'H' + b2 }, g)
	if (r.join === 2) accArrow(g, b2, by, -bd)
	if (r.join === 3) accArrow(g, a2, ay, -ad)
	accSvg('text', { x: ax + ad * 12, y: ay - 6 }, g).textContent = '1'
	var oneToOne = r.many.f.pk
	accSvg('text', { x: bx + bd * 12, y: by - (oneToOne ? 6 : 4), 'class': oneToOne ? '' : 'many' }, g).textContent = oneToOne ? '1' : '\u221E'
	accSvg('path', { 'class': 'hit', d: 'M' + ax + ' ' + ay + 'H' + a2 + 'L' + b2 + ' ' + by + 'H' + bx }, g)
}

// Outer joins end in an arrowhead pointing at the table.
function accArrow(g, x, y, dir) {
	var tip = x + dir * 4
	var base = x - dir * 6
	accSvg('path', { 'class': 'arrow', d: 'M' + tip + ' ' + y + 'L' + base + ' ' + (y - 5) + 'V' + (y + 5) + 'z' }, g)
}

// Pointer handling ------------------------------------------------------------

function accPoint(event) {
	var box = acc.canvas.getBoundingClientRect()
	return { x: event.clientX - box.left, y: event.clientY - box.top }
}

function accStartDrag(event, drag) {
	drag.sx = event.clientX
	drag.sy = event.clientY
	drag.moved = false
	acc.drag = drag
	try {
		event.target.setPointerCapture(event.pointerId)
	} catch (e) {
		// Dragging still works through the document listeners.
	}
}

function accCanvasDown(event) {
	if (event.button !== 0) return
	accStopLinking()
	var target = event.target
	var join = target.closest('.acc-join')
	var box = target.closest('.acc-table')
	if (join) {
		event.preventDefault()
		acc.scroller.focus({ preventScroll: true })
		accSelect(null, null, join.rel)
		return
	}
	if (!box) {
		if (target === acc.canvas || target === acc.scroller) accSelect(null)
		return
	}
	var t = box.table
	var field = target.closest('.acc-field')
	if (field) {
		event.preventDefault()
		acc.scroller.focus({ preventScroll: true })
		accSelect(t, field.end.f)
		accStartDrag(event, { kind: 'field', end: field.end })
	} else if (target.closest('.acc-grip')) {
		event.preventDefault()
		accSelect(t)
		accStartDrag(event, { kind: 'size', t: t, w: t.w, h: t.h })
	} else if (target.closest('.acc-table-title')) {
		event.preventDefault()
		acc.scroller.focus({ preventScroll: true })
		accSelect(t)
		accStartDrag(event, { kind: 'move', t: t, x: t.x, y: t.y })
	} else {
		accSelect(t)
	}
}

function accListDown(event) {
	if (event.button !== 0) return
	accSelectListItem(event.currentTarget)
	accStartDrag(event, { kind: 'list', t: event.currentTarget.table })
}

function accGhost(text, icon) {
	acc.ghost = accEl('div', 'acc-ghost', acc.root)
	if (icon) accIcon(icon, acc.ghost)
	accEl('span', '', acc.ghost, text)
	acc.root.classList.add('dragging')
}

function accMarkTargets(end, on) {
	for (var i = 0; i < acc.pairs.length; i++) {
		var p = acc.pairs[i]
		var other = accSame(p.one, end) ? p.many : (accSame(p.many, end) ? p.one : null)
		if (other) other.f.el.classList.toggle('target', on)
	}
}

function accFieldAt(x, y) {
	var el = document.elementFromPoint(x, y)
	var field = el && el.closest ? el.closest('.acc-field') : null
	return field ? field.end : null
}

function accDragMove(event) {
	var d = acc.drag
	if (!d) return
	var dx = event.clientX - d.sx, dy = event.clientY - d.sy
	if (!d.moved) {
		if (Math.abs(dx) + Math.abs(dy) < 5) return
		d.moved = true
		if (d.kind === 'field') {
			accGhost(d.end.f.name, d.end.f.pk ? 'svg:key' : '')
			if (acc.hints) accMarkTargets(d.end, true)
		} else if (d.kind === 'list') {
			accGhost(d.t.name, 'svg:table')
		}
	}
	if (acc.ghost) {
		acc.ghost.style.left = event.clientX + 14 + 'px'
		acc.ghost.style.top = event.clientY + 12 + 'px'
	}
	if (d.kind === 'move') {
		d.t.x = Math.max(0, Math.round(d.x + dx))
		d.t.y = Math.max(0, Math.round(d.y + dy))
		accPlace(d.t)
		accDrawLines()
	} else if (d.kind === 'size') {
		d.t.w = Math.max(120, Math.round(d.w + dx))
		d.t.h = Math.max(60, Math.round(d.h + dy))
		accPlace(d.t)
		accDrawLines()
	} else if (d.kind === 'dialog') {
		d.dialog.dx = d.x + dx
		d.dialog.dy = d.y + dy
		d.dialog.box.style.transform = 'translate(' + d.dialog.dx + 'px,' + d.dialog.dy + 'px)'
	} else if (d.kind === 'field') {
		var over = accFieldAt(event.clientX, event.clientY)
		if (over && over.t === d.end.t) over = null
		if (d.over) d.over.f.el.classList.remove('over')
		d.over = over
		if (over) over.f.el.classList.add('over')
		var p = accPoint(event)
		var t = d.end.t
		var sx = p.x < t.x + t.w / 2 ? t.x : t.x + t.w
		acc.rubber.setAttribute('d', 'M' + sx + ' ' + accFieldY(d.end) + 'L' + p.x + ' ' + p.y)
	}
}

function accEndDrag() {
	var d = acc.drag
	acc.drag = null
	if (acc.ghost) {
		acc.ghost.remove()
		acc.ghost = null
	}
	acc.root.classList.remove('dragging')
	acc.rubber.removeAttribute('d')
	if (d && d.kind === 'field') {
		accMarkTargets(d.end, false)
		if (d.over) d.over.f.el.classList.remove('over')
	}
	return d
}

function accDragUp(event) {
	if (!acc.drag) return
	if (acc.drag.kind === 'field' && !acc.drag.moved) accDragMove(event)
	var d = accEndDrag()
	if (!d.moved) return
	if (d.kind === 'move' || d.kind === 'size') {
		accFitCanvas()
	} else if (d.kind === 'field') {
		var over = accFieldAt(event.clientX, event.clientY)
		if (over && over.t !== d.end.t) accRelate(d.end, over)
	} else if (d.kind === 'list') {
		var el = document.elementFromPoint(event.clientX, event.clientY)
		if (!el || !acc.scroller.contains(el)) return
		var p = accPoint(event)
		accShowTable(d.t, p.x - 40, p.y - 12)
		accSelect(d.t)
		accChanged()
	}
}

// Only valid pairs reach the Edit Relationships dialog box.
function accRelate(a, b) {
	var rel = accOrient(a, b)
	var wrong = accWhyWrong(rel)
	if (wrong) {
		accNotice(wrong, true)
		return
	}
	accHideNotice()
	var existing = accFindPair(acc.rels, rel)
	if (existing) accOpenEdit(existing)
	else accOpenEdit(null, rel)
}

// Pointer capture can retarget double-clicks, so look up what is under the pointer.
function accTargetAt(event) {
	return document.elementFromPoint(event.clientX, event.clientY) || event.target
}

function accCanvasDblClick(event) {
	var target = accTargetAt(event)
	var join = target.closest('.acc-join')
	if (join) {
		accOpenEdit(join.rel)
		return
	}
	var title = target.closest('.acc-table-title')
	if (title) accOpenTable(title.parentNode.table)
}

function accCanvasMenu(event) {
	event.preventDefault()
	var join = event.target.closest('.acc-join')
	var box = event.target.closest('.acc-table')
	var entries
	if (join) {
		accSelect(null, null, join.rel)
		entries = [
			{ label: 'Edit Relationship...', icon: 'svg:editrel', action: 'editRel', arg: join.rel },
			{ label: 'Delete', icon: 'x-lg', color: '#d13438', keys: 'Del', action: 'deleteRel', arg: join.rel }
		]
	} else if (box) {
		var t = box.table
		accSelect(t)
		entries = [
			{ label: 'Table Design', icon: 'svg:design', action: 'designTable', arg: t },
			{ label: 'Open Datasheet', icon: 'svg:table', action: 'openTable', arg: t },
			'-',
			{ label: 'Show Direct Relationships', icon: 'svg:direct', action: 'showDirect' },
			{ label: 'Size to Fit', icon: 'arrows-angle-contract', action: 'fitTable', arg: t },
			{ label: 'Hide Table', icon: 'eye-slash', color: ACC_BLUE, action: 'hideThis', arg: t }
		]
	} else {
		accSelect(null)
		entries = [
			{ label: 'Show All', icon: 'svg:rel', action: 'showAll', when: 'anyRel' },
			{ label: 'Save Layout', icon: 'save', color: ACC_PURPLE, action: 'save' },
			'-',
			{ label: 'Edit Relationships...', icon: 'svg:editrel', action: 'editRelationships', when: 'canRelate' }
		]
	}
	accOpenMenu(entries, event.clientX, event.clientY)
}

var accArrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

// With the keyboard, press Enter on one field and then on its match.
function accFieldKey(event) {
	var end = event.target.end
	if (event.key === 'Escape' && acc.linking) {
		accStopLinking()
		return
	}
	if (event.key !== 'Enter' && event.key !== ' ') return
	event.preventDefault()
	accSelect(end.t, end.f)
	var from = acc.linking
	accStopLinking()
	if (from && from.t !== end.t) {
		accRelate(from, end)
		return
	}
	acc.linking = end
	if (acc.hints) accMarkTargets(end, true)
	accNotice('Now press Enter on the matching field in another table.')
}

function accStopLinking() {
	if (acc.linking) accMarkTargets(acc.linking, false)
	acc.linking = null
}

function accCanvasKey(event) {
	if (event.target.end) {
		accFieldKey(event)
		return
	}
	var dir = accArrows[event.key]
	if (!dir || !event.target.classList.contains('acc-table-title')) return
	event.preventDefault()
	var t = event.target.parentNode.table
	accSelect(t)
	t.x = Math.max(0, t.x + dir[0] * 10)
	t.y = Math.max(0, t.y + dir[1] * 10)
	accPlace(t)
	accFitCanvas()
	accDrawLines()
}

// Guidance --------------------------------------------------------------------

function accCloseTip() {
	acc.tipClosed = true
	acc.tip.hidden = true
}

function accToggleHints() {
	acc.hints = !acc.hints
	if (acc.hints) {
		acc.tipClosed = false
		accOpenRelationships()
	}
	accUpdateTip()
	accUpdateCommands()
}

function accUpdateTip() {
	var done = accCountDone()
	var all = acc.pairs.length > 0 && done === acc.pairs.length
	var text = 'Drag a primary key field from one table onto the matching field in another table to create a relationship. Double-click a table in the Navigation Pane to see its records.'
	if (acc.error) text = acc.error + ' Records are not available.'
	if (all) {
		text = 'Well done! You created every relationship in the ' + acc.database + ' database.'
		if (!acc.wasDone) acc.tipClosed = false
	} else if (acc.hints) {
		for (var p = 0; p < acc.pairs.length; p++) {
			var pair = acc.pairs[p]
			if (accFindPair(acc.rels, pair)) continue
			text = 'Hint: Drag ' + pair.one.f.name + ' from the ' + pair.one.t.name + ' table onto ' + pair.many.f.name +
				' in the ' + pair.many.t.name + ' table, then click Create.'
			break
		}
	}
	acc.wasDone = all
	acc.tip.classList.toggle('done', all)
	acc.tipIcon.className = 'bi bi-' + (all ? 'check-circle-fill' : (acc.hints ? 'lightbulb-fill' : 'info-circle-fill'))
	acc.tipText.textContent = text
	acc.tip.hidden = acc.tipClosed
}

// ---------------------------------------------------------------------------
// Dialogs
// ---------------------------------------------------------------------------

function accDialog(title, onOk) {
	accCloseMenu()
	var d = { dx: 0, dy: 0, onOk: onOk, back: accEl('div', 'acc-back', acc.root), focus: document.activeElement }
	d.box = accEl('div', 'acc-dialog', d.back)
	d.box.setAttribute('role', 'dialog')
	d.box.setAttribute('aria-modal', 'true')
	d.box.setAttribute('aria-label', title)
	var bar = accEl('div', 'acc-dialog-bar', d.box)
	bar.dialog = d
	bar.addEventListener('pointerdown', accDialogDrag)
	accEl('h2', '', bar, title)
	var x = accIconButton('acc-dialog-x', bar, 'x-lg', 'Close', accCloseDialog)
	x.tabIndex = -1
	d.body = accEl('div', 'acc-dialog-body', d.box)
	d.back.addEventListener('mousedown', accDialogBackDown)
	acc.dialogs.push(d)
	return d
}

function accDialogBackDown(event) {
	if (event.target === event.currentTarget) event.preventDefault()
}

function accDialogDrag(event) {
	if (event.button !== 0 || event.target.closest('button')) return
	var d = event.currentTarget.dialog
	accStartDrag(event, { kind: 'dialog', dialog: d, x: d.dx, y: d.dy })
}

function accCloseDialog() {
	var d = acc.dialogs.pop()
	if (!d) return
	d.back.remove()
	if (d.focus && d.focus.isConnected && d.focus !== document.body) {
		d.focus.focus({ preventScroll: true })
		if (d.focus.classList.contains('acc-cell')) d.focus.select()
	}
}

function accDialogButton(parent, label, handler, primary) {
	return accButton('acc-btn' + (primary ? ' primary' : ''), parent, label, handler)
}

function accAcceptDialog() {
	var d = acc.dialogs[acc.dialogs.length - 1]
	accCloseDialog()
	if (d.onOk) d.onOk()
}

function accDialogKey(event) {
	var d = acc.dialogs[acc.dialogs.length - 1]
	if (event.key === 'Escape') {
		event.preventDefault()
		accCloseDialog()
	} else if (event.key === 'Enter') {
		event.preventDefault()
		var button = event.target.tagName === 'BUTTON' ? event.target : d.box.querySelector('.acc-btn.primary:not(:disabled)')
		if (button) button.click()
	} else if (event.key === 'Tab') {
		var items = d.body.querySelectorAll('select:not(:disabled), input:not(:disabled), button:not(:disabled)')
		if (!items.length) return
		var first = items[0], last = items[items.length - 1]
		if (!d.body.contains(document.activeElement)) {
			event.preventDefault()
			first.focus()
		} else if (event.shiftKey && document.activeElement === first) {
			event.preventDefault()
			last.focus()
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault()
			first.focus()
		}
	}
}

function accMessage(paragraphs, kind, onOk) {
	var d = accDialog('Microsoft Access', onOk)
	var msg = accEl('div', 'acc-msg', d.body)
	var icons = { warn: 'exclamation-triangle-fill', err: 'x-circle-fill', ask: 'question-circle-fill', info: 'info-circle-fill' }
	accIcon(icons[kind] || icons.info, msg).classList.add(kind || 'info')
	d.content = accEl('div', '', msg)
	for (var i = 0; i < paragraphs.length; i++) accEl('p', '', d.content, paragraphs[i])
	var buttons = accEl('div', 'acc-buttons', d.body)
	var ok = accDialogButton(buttons, onOk ? 'Yes' : 'OK', accAcceptDialog, true)
	if (onOk) accDialogButton(buttons, 'No', accCloseDialog)
	ok.focus()
	return d
}

function accConfirm(question, detail, onOk) {
	accMessage(detail ? [question, detail] : [question], 'ask', onOk)
}

function accSave() {
	if (!accCommitCell()) return
	if (acc.graded && acc.doc && acc.doc.kind === 'sheet' && acc.doc.table.editable) {
		accNotice('The changes you make to records stay here until you reload the page.')
		return
	}
	accNotice(acc.graded ? 'Saved. Your relationships will be here when you come back.' : 'Saved. Your relationships stay here until you reload the page.')
}

function accAskRestart() {
	// In an activity, starting over also erases the saved credit.
	if (accActId()) {
		accAskReset()
		return
	}
	accConfirm('Start over?', 'This removes every relationship you created and puts the tables back where they started.' +
		(acc.graded ? ' You keep any credit you have earned.' : ''), accRestart)
}

function accRestart() {
	acc.rels = []
	accCloseAll()
	for (var i = 0; i < acc.tables.length; i++) {
		var t = acc.tables[i]
		t.rows = []
		for (var r = 0; r < t.original.length; r++) t.rows.push(t.original[r].slice())
	}
	accStopLinking()
	acc.tipClosed = false
	acc.wasDone = false
	accSelect(null)
	acc.laidOut = false
	accOpenRelationships()
}

function accHelp() {
	var d = accMessage(['To create a relationship between two tables:'], 'info')
	var list = accEl('ol', '', d.content)
	accEl('li', '', list, 'Find the primary key (marked with a key) in the primary table.')
	accEl('li', '', list, 'Drag that field onto the matching foreign key field in the related table.')
	accEl('li', '', list, 'In the Edit Relationships dialog box, Enforce Referential Integrity tells Access to keep the tables consistent.')
	accEl('li', '', list, 'Click Create. A join line connects the two fields, with 1 on the primary side and \u221E on the many side.')
	var more = accEl('ul', '', d.content)
	accEl('li', '', more, 'Double-click a join line to edit it. Click it and press Delete to remove it.')
	accEl('li', '', more, 'Drag a table by its title bar to move it.')
	accEl('li', '', more, 'Double-click a table in the Navigation Pane to see its records.')
	var lookups = []
	for (var i = 0; i < acc.tables.length; i++) {
		var t = acc.tables[i]
		if (!t.editable) continue
		if (t.canAdd) {
			lookups.push(t.name)
			continue
		}
		var names = []
		for (var j = 0; j < t.fields.length; j++) {
			if (t.fields[j].editable) names.push(t.fields[j].name)
		}
		accEl('li', '', more, 'In the ' + t.name + ' datasheet, you can type numbers in ' + names.join(' and ') + '.')
	}
	if (lookups.length) {
		accEl('li', '', more, 'In the ' + lookups.join(' and ') + ' datasheet' + (lookups.length > 1 ? 's' : '') +
			', you can edit records or type in the blank row at the bottom to add one.')
	}
}

// Edit Relationships ------------------------------------------------------------

function accEditRelationships() {
	if (acc.selRel) {
		accOpenEdit(acc.selRel)
		return
	}
	if (acc.selTable) {
		for (var i = 0; i < acc.rels.length; i++) {
			if (acc.rels[i].one.t === acc.selTable || acc.rels[i].many.t === acc.selTable) {
				accOpenEdit(acc.rels[i])
				return
			}
		}
	}
	// With known relationships, the fields are chosen and checked first.
	if (acc.pairs.length) accOpenNew()
	else accOpenEdit(null, null)
}

function accSelectBox(parent, label) {
	var select = accEl('select', '', parent)
	select.setAttribute('aria-label', label)
	return select
}

function accOption(select, value, text) {
	accEl('option', '', select, text).value = value
}

function accFillTables(select, t) {
	select.textContent = ''
	accOption(select, '', '')
	for (var i = 0; i < acc.tables.length; i++) accOption(select, String(i), acc.tables[i].name)
	select.value = t ? String(acc.tables.indexOf(t)) : ''
}

function accFillFields(select, tableSelect, f) {
	select.textContent = ''
	accOption(select, '', '')
	var t = tableSelect.value === '' ? null : acc.tables[+tableSelect.value]
	if (t) {
		for (var i = 0; i < t.fields.length; i++) accOption(select, String(i), t.fields[i].name)
	}
	select.value = f ? String(f.col) : ''
}

function accPicked(tableSelect, fieldSelect) {
	if (tableSelect.value === '' || fieldSelect.value === '') return null
	var t = acc.tables[+tableSelect.value]
	return { t: t, f: t.fields[+fieldSelect.value] }
}

function accCheck(parent, label, checked, sub) {
	var wrap = accEl('label', 'acc-check' + (sub ? ' sub' : ''), parent)
	var input = accEl('input', '', wrap)
	input.type = 'checkbox'
	input.checked = !!checked
	accEl('span', '', wrap, label)
	input.addEventListener('change', accUpdateEdit)
	return input
}

function accOpenEdit(existing, draft) {
	var rel = existing || draft || { one: null, many: null }
	var d = accDialog('Edit Relationships')
	acc.edit = d
	d.existing = existing || null
	d.join = existing ? existing.join : 1

	var grid = accEl('div', 'acc-edit', d.body)
	var left = accEl('div', '', grid)
	var heads = accEl('div', 'acc-edit-grid', left)
	accEl('span', '', heads, 'Table/Query:')
	accEl('span', '', heads, 'Related Table/Query:')
	d.t1 = accSelectBox(heads, 'Table/Query')
	d.t2 = accSelectBox(heads, 'Related Table/Query')
	var cells = accEl('div', 'acc-edit-grid acc-edit-cells', left)
	d.f1 = accSelectBox(cells, 'Field in Table/Query')
	d.f2 = accSelectBox(cells, 'Field in Related Table/Query')
	accSetEditPair(rel.one, rel.many)
	if (existing || acc.pairs.length) {
		d.t1.disabled = d.t2.disabled = d.f1.disabled = d.f2.disabled = true
	}
	d.t1.addEventListener('change', accEditTableChange)
	d.t2.addEventListener('change', accEditTableChange)
	d.f1.addEventListener('change', accUpdateEdit)
	d.f2.addEventListener('change', accUpdateEdit)

	var checks = accEl('div', '', left)
	checks.style.marginTop = '14px'
	d.enforce = accCheck(checks, 'Enforce Referential Integrity', existing ? existing.enforce : true)
	d.cascadeUpdate = accCheck(checks, 'Cascade Update Related Fields', existing ? existing.cascadeUpdate : true, true)
	d.cascadeDelete = accCheck(checks, 'Cascade Delete Related Records', existing ? existing.cascadeDelete : true, true)

	var type = accEl('div', 'acc-reltype', left)
	accEl('span', '', type, 'Relationship Type:')
	d.type = accEl('output', '', type)

	var side = accEl('div', 'acc-edit-side', grid)
	d.ok = accDialogButton(side, existing ? 'OK' : 'Create', accAcceptEdit, true)
	accDialogButton(side, 'Cancel', accCloseDialog)
	d.joinBtn = accDialogButton(side, 'Join Type...', accOpenJoin)
	accDialogButton(side, 'Create New...', accOpenNew)

	d.feedback = accEl('div', 'acc-feedback', grid)
	d.feedback.setAttribute('role', 'alert')
	accIcon('exclamation-circle-fill', d.feedback)
	d.feedbackText = accEl('span', '', d.feedback)
	d.feedback.hidden = true

	accUpdateEdit()
	if (rel.one) d.ok.focus()
	else d.t1.focus()
}

function accSetEditPair(one, many) {
	var d = acc.edit
	accFillTables(d.t1, one && one.t)
	accFillTables(d.t2, many && many.t)
	accFillFields(d.f1, d.t1, one && one.f)
	accFillFields(d.f2, d.t2, many && many.f)
}

function accEditTableChange(event) {
	var d = acc.edit
	if (event.target === d.t1) accFillFields(d.f1, d.t1)
	else accFillFields(d.f2, d.t2)
	accUpdateEdit()
}

function accEditPair() {
	var d = acc.edit
	var one = accPicked(d.t1, d.f1), many = accPicked(d.t2, d.f2)
	return one && many ? { one: one, many: many } : null
}

function accUpdateEdit() {
	var d = acc.edit
	var pair = accEditPair()
	var boxes = [d.cascadeUpdate, d.cascadeDelete]
	for (var i = 0; i < boxes.length; i++) {
		boxes[i].disabled = !d.enforce.checked
		if (!d.enforce.checked) boxes[i].checked = false
		boxes[i].parentNode.classList.toggle('off', !d.enforce.checked)
	}
	d.type.textContent = pair ? accRelType(pair) : ''
	d.ok.disabled = !pair
	d.joinBtn.disabled = !pair
	d.feedback.hidden = true
}

function accEditError(text) {
	acc.edit.feedbackText.textContent = text
	acc.edit.feedback.hidden = false
}

// Explains why two fields should not be related, or returns "".
function accWhyWrong(pair) {
	if (!acc.pairs.length || accFindPair(acc.pairs, pair)) return ''
	var a = pair.one, b = pair.many
	var lead = a.f.name + ' and ' + b.f.name + ' do not belong together. '
	if (a.f.pk && b.f.pk) return lead + 'Both are primary keys. Relate a primary key to a foreign key in another table.'
	if (!a.f.pk && !b.f.pk) return lead + 'One of the fields should be a primary key, marked with a key icon.'
	var key = a.f.pk ? a : b
	var other = a.f.pk ? b : a
	var related = false
	for (var i = 0; i < acc.pairs.length; i++) {
		if (acc.pairs[i].one.t === key.t && acc.pairs[i].many.t === other.t) related = true
	}
	if (!related) return lead + 'The ' + other.t.name + ' table has no foreign key for the ' + key.t.name + ' table.'
	return lead + other.f.name + ' is not the foreign key for the ' + key.t.name + ' table. Look for the field in ' +
		other.t.name + ' that refers to ' + key.t.name + '.'
}

function accHasOrphans(rel) {
	var known = {}
	for (var i = 0; i < rel.one.t.rows.length; i++) known[rel.one.t.rows[i][rel.one.f.col]] = true
	for (var j = 0; j < rel.many.t.rows.length; j++) {
		var v = rel.many.t.rows[j][rel.many.f.col]
		if (v !== '' && !known[v]) return true
	}
	return false
}

function accAcceptEdit() {
	var d = acc.edit
	var pair = accEditPair()
	if (!pair) return
	if (pair.one.t === pair.many.t) {
		accEditError('Choose fields from two different tables.')
		return
	}
	if (!d.existing && accFindPair(acc.rels, pair)) {
		accEditError('A relationship between these fields already exists.')
		return
	}
	var rel = d.existing || accOrient(pair.one, pair.many)
	var enforce = d.enforce.checked
	if (enforce && rel.one.f.kind !== rel.many.f.kind) {
		accMessage(['Relationship must be on the same number of fields with the same data types.',
			rel.one.f.name + ' is ' + rel.one.f.type + ' and ' + rel.many.f.name + ' is ' + rel.many.f.type + '.'], 'warn')
		return
	}
	if (enforce && !rel.one.f.pk) {
		accMessage(['No unique index found for the referenced field of the primary table.',
			'To enforce referential integrity, one of the fields must be a primary key.'], 'warn')
		return
	}
	var wrong = accWhyWrong(pair)
	if (wrong) {
		accEditError(wrong)
		return
	}
	// Known relationships can always be created, whatever data the tables hold.
	if (enforce && !acc.pairs.length && accHasOrphans(rel)) {
		accMessage(["Microsoft Access can't create this relationship and enforce referential integrity.",
			"Data in the table '" + rel.many.t.name + "' violates referential integrity rules."], 'err')
		return
	}
	if (!rel.one.f.pk && rel.many.f.pk) rel = { one: rel.many, many: rel.one }
	// Join types 2 and 3 follow the sides shown in the dialog box.
	var join = d.join
	if (join > 1 && !accSame(rel.one, pair.one)) join = 5 - join
	rel.enforce = enforce
	rel.cascadeUpdate = enforce && d.cascadeUpdate.checked
	rel.cascadeDelete = enforce && d.cascadeDelete.checked
	rel.join = join
	if (!d.existing) {
		rel.id = acc.nextId++
		acc.rels.push(rel)
		accShowTable(rel.one.t)
		accShowTable(rel.many.t)
		var credited = accFindPair(acc.pairs, rel)
		if (credited && credited.ansid) {
			acc.creditQueue.push(credited.ansid)
			accSaveCredit()
		}
	}
	accCloseDialog()
	accSelect(null, null, null)
	accChanged()
	acc.scroller.focus({ preventScroll: true })
}

function accOpenJoin() {
	var pair = accEditPair()
	var a = "'" + pair.one.t.name + "'", b = "'" + pair.many.t.name + "'"
	var d = accDialog('Join Properties', accAcceptJoin)
	acc.joinDialog = d
	var box = accEl('div', 'acc-radios', d.body)
	var labels = [
		'1: Only include rows where the joined fields from both tables are equal.',
		'2: Include ALL records from ' + a + ' and only those records from ' + b + ' where the joined fields are equal.',
		'3: Include ALL records from ' + b + ' and only those records from ' + a + ' where the joined fields are equal.'
	]
	for (var i = 0; i < 3; i++) {
		var wrap = accEl('label', 'acc-check', box)
		var radio = accEl('input', '', wrap)
		radio.type = 'radio'
		radio.name = 'accjoin'
		radio.value = String(i + 1)
		radio.checked = acc.edit.join === i + 1
		accEl('span', '', wrap, labels[i])
	}
	var buttons = accEl('div', 'acc-buttons', d.body)
	accDialogButton(buttons, 'OK', accAcceptDialog, true).focus()
	accDialogButton(buttons, 'Cancel', accCloseDialog)
}

function accAcceptJoin() {
	// The dialog has been removed from the page, but its inputs keep their state.
	acc.edit.join = +acc.joinDialog.body.querySelector('input:checked').value
}

function accOpenNew() {
	var d = accDialog('Create New')
	acc.newDialog = d
	var form = accEl('div', 'acc-form', d.body)
	d.t1 = accFormSelect(form, 'Left Table Name:')
	d.t2 = accFormSelect(form, 'Right Table Name:')
	d.f1 = accFormSelect(form, 'Left Column Name:')
	d.f2 = accFormSelect(form, 'Right Column Name:')
	accFillTables(d.t1)
	accFillTables(d.t2)
	accFillFields(d.f1, d.t1)
	accFillFields(d.f2, d.t2)
	form.addEventListener('change', accNewChange)
	d.feedback = accEl('div', 'acc-feedback', form)
	d.feedback.setAttribute('role', 'alert')
	accIcon('exclamation-circle-fill', d.feedback)
	d.feedbackText = accEl('span', '', d.feedback)
	d.feedback.hidden = true
	var buttons = accEl('div', 'acc-buttons', d.body)
	d.ok = accDialogButton(buttons, 'OK', accAcceptNew, true)
	d.ok.disabled = true
	accDialogButton(buttons, 'Cancel', accCloseDialog)
	d.t1.focus()
}

function accFormSelect(form, label) {
	var wrap = accEl('label', '', form)
	accEl('span', '', wrap, label)
	return accEl('select', '', wrap)
}

function accNewChange(event) {
	var d = acc.newDialog
	if (event.target === d.t1) accFillFields(d.f1, d.t1)
	if (event.target === d.t2) accFillFields(d.f2, d.t2)
	d.ok.disabled = !(accPicked(d.t1, d.f1) && accPicked(d.t2, d.f2))
	d.feedback.hidden = true
}

function accAcceptNew() {
	var d = acc.newDialog
	var a = accPicked(d.t1, d.f1), b = accPicked(d.t2, d.f2)
	var wrong = a.t === b.t ? 'Choose fields from two different tables.' : accWhyWrong(accOrient(a, b))
	if (wrong) {
		d.feedbackText.textContent = wrong
		d.feedback.hidden = false
		return
	}
	accCloseDialog()
	accRelate(a, b)
}

// Records credit for new relationships one at a time, so the first two
// cannot create separate grade rows.
function accSaveCredit() {
	if (acc.savingCredit) return
	if (acc.resetting) {
		// A reset waits for the save in progress, then drops the rest.
		acc.creditQueue = []
		accSendReset()
		return
	}
	if (!acc.creditQueue.length) return
	acc.savingCredit = true
	var form = { body: new URLSearchParams() }
	form.body.set('id', app.id)
	form.body.set('actid', app.actid)
	form.body.set('ansid', acc.creditQueue[0])
	fetch('../guess/merge_ans.cfm', form).then(text_done).then(accCreditSaved).catch(accCreditFailed)
}

function accCreditSaved(response) {
	var text = String(response).trim()
	var pct = parseFloat(text)
	if (!text || isNaN(pct)) throw new Error('Unexpected response')
	acc.creditQueue.shift()
	acc.savingCredit = false
	accShowEarned(pct)
	accSaveCredit()
}

function accShowEarned(pct) {
	var bar = $('.progress-bar')
	bar.css('width', Math.min(100, pct) + '%')
		.attr('aria-valuenow', pct)
		.text(pct ? pct + '%' : '')
		.toggleClass('bg-primary', pct < 100)
		.toggleClass('bg-success', pct >= 100)
}

function accCreditFailed() {
	acc.savingCredit = false
	if (acc.resetting) {
		accSaveCredit()
		return
	}
	accConfirm('Your progress could not be saved.', 'Do you want to try again?', accSaveCredit)
}

// The actid on the URL, or the one the page found when the URL has none.
function accActId() {
	return parseInt(new URLSearchParams(location.search).get('actid'), 10) || app.actid || 0
}

function accAskReset() {
	if (acc.resetting) return
	accConfirm('Start over?', 'This removes every relationship you created and erases the credit you earned.', accReset)
}

function accReset() {
	acc.resetting = true
	accSaveCredit()
}

function accSendReset() {
	var form = { body: new URLSearchParams() }
	form.body.set('id', app.id)
	fetch('../Grade/reset_act.cfm?actid=' + accActId(), form).then(text_done).then(accResetDone).catch(accResetFailed)
}

function accResetDone(response) {
	if (String(response).trim() !== '0') throw new Error('Unexpected response')
	acc.resetting = false
	accShowEarned(0)
	accHideNotice()
	accRestart()
}

function accResetFailed() {
	acc.resetting = false
	accConfirm('This activity could not be started over.', 'Do you want to try again?', accReset)
}

function accAskDelete(rel) {
	acc.pending = rel
	accConfirm('Are you sure you want to permanently delete the selected relationship from your database?', '', accDeleteRel)
}

function accDeleteRel() {
	var at = acc.rels.indexOf(acc.pending)
	if (at >= 0) acc.rels.splice(at, 1)
	acc.pending = null
	accSelect(null)
	accChanged()
}

// ---------------------------------------------------------------------------
// Datasheet and Design views
// ---------------------------------------------------------------------------

function accOpenTable(t) {
	accOpenDoc(t, 'sheet')
}

function accDesignTable(t) {
	accOpenDoc(t, 'design')
}

function accOpenDoc(t, kind) {
	var doc = accFindDoc('t:' + t.name)
	if (!doc) {
		doc = accNewDoc('t:' + t.name, kind, t.name, accEl('div', 'acc-doc'))
		doc.table = t
		doc.row = 0
		doc.col = 0
		doc.field = 0
		doc.sortCol = -1
		doc.sortDir = 1
		doc.rows = t.rows.slice()
		accBuildDoc(doc)
	} else if (kind === 'design' && doc.kind !== kind) {
		doc.kind = kind
		accBuildDoc(doc)
	}
	accActivate(doc)
}

function accSetView(kind) {
	var doc = acc.doc
	if (!doc || !doc.table || doc.kind === kind) return
	doc.kind = kind
	accBuildDoc(doc)
	accActivate(doc)
}

function accBuildDoc(doc) {
	accCommitCell()
	doc.el.textContent = ''
	doc.el.className = 'acc-doc' + (doc.kind === 'design' ? ' acc-design' : '')
	if (doc.kind === 'design') accBuildDesign(doc)
	else accBuildSheet(doc)
}

function accGrid(parent, heads) {
	var grid = accEl('table', 'acc-grid', parent)
	var row = accEl('tr', '', accEl('thead', '', grid))
	accEl('th', 'acc-rowsel', row)
	for (var i = 0; i < heads.length; i++) accEl('th', '', row, heads[i])
	return accEl('tbody', '', grid)
}

function accBuildSheet(doc) {
	var t = doc.table
	var sheet = accEl('div', 'acc-sheet', doc.el)
	sheet.tabIndex = 0
	sheet.setAttribute('aria-label', t.name + ' datasheet')
	sheet.addEventListener('keydown', accSheetKey)
	var heads = []
	for (var i = 0; i < t.fields.length; i++) heads.push(t.fields[i].name)
	doc.body = accGrid(sheet, heads)
	doc.heads = doc.body.parentNode.tHead.rows[0].cells
	for (i = 0; i < t.fields.length; i++) {
		doc.heads[i + 1].setAttribute('data-col', i)
		if (doc.sortCol === i) accIcon(doc.sortDir > 0 ? 'arrow-up' : 'arrow-down', doc.heads[i + 1])
	}
	for (var r = 0; r < doc.rows.length; r++) accBuildRow(doc, doc.rows[r])
	if (t.canAdd) {
		accBuildNewRow(doc)
	} else {
		var fresh = accEl('tr', 'new', doc.body)
		accEl('th', 'acc-rowsel', fresh, '*')
		for (i = 0; i < t.fields.length; i++) {
			accEl('td', t.fields[i].type === 'AutoNumber' ? 'num' : '', fresh, t.fields[i].type === 'AutoNumber' ? '(New)' : '')
		}
	}
	doc.body.parentNode.addEventListener('click', accSheetClick)
	doc.body.parentNode.addEventListener('contextmenu', accSheetMenu)
	doc.body.addEventListener('focusin', accCellFocus)
	doc.body.addEventListener('focusout', accCellBlur)
	doc.body.addEventListener('input', accCellInput)
	doc.cellTab = null

	var bar = accEl('div', 'acc-recbar', doc.el)
	accEl('span', 'acc-recgap', bar, 'Record:')
	doc.recFirst = accRecButton(bar, 'skip-start-fill', 'First record', 'first')
	doc.recPrev = accRecButton(bar, 'caret-left-fill', 'Previous record', 'prev')
	doc.recNo = accEl('input', 'acc-recno', bar)
	doc.recNo.setAttribute('aria-label', 'Current record')
	doc.recNo.addEventListener('focus', accRecFocus)
	doc.recNo.addEventListener('keydown', accRecKey)
	doc.recNo.addEventListener('blur', accMarkCell)
	doc.recNext = accRecButton(bar, 'caret-right-fill', 'Next record', 'next')
	doc.recLast = accRecButton(bar, 'skip-end-fill', 'Last record', 'last')
	accIconButton('acc-iconbtn', bar, 'caret-right', 'New (blank) record', accGoNewRecord).disabled = !t.canAdd
	accEl('span', 'acc-recgap', bar, t.total > t.rows.length ? 'Showing ' + t.rows.length + ' of ' + t.total : 'No Filter').style.marginLeft = '12px'
	doc.search = accEl('input', 'acc-recno', bar)
	doc.search.style.width = '120px'
	doc.search.placeholder = 'Search'
	doc.search.setAttribute('aria-label', 'Search records')
	doc.search.addEventListener('input', accSearch)
	doc.search.addEventListener('keydown', accSearchKey)
	doc.sheet = sheet
	accMarkCell(doc)
}

// Builds one datasheet row. The blank row for a new record has isNew set.
function accBuildRow(doc, record, isNew) {
	var t = doc.table
	var tr = accEl('tr', isNew ? 'new add' : '', doc.body)
	accEl('th', 'acc-rowsel', tr, isNew ? '*' : '')
	var hinted = false
	for (var i = 0; i < t.fields.length; i++) {
		var f = t.fields[i]
		var kind = f.kind
		var v = record[i]
		if (kind === 'yesno') {
			var box = accEl('input', '', accEl('td', 'mid', tr))
			box.type = 'checkbox'
			box.checked = v === '1'
			box.disabled = true
		} else if (f.editable) {
			var cell = accEl('td', (kind === 'number' ? 'num' : 'txt') + ' edit', tr)
			var holder = kind === 'number' ? cell : accEl('div', 'acc-fit', cell)
			var input = accEl('input', 'acc-cell', holder)
			input.type = 'text'
			input.autocomplete = 'off'
			input.size = 1
			input.value = v
			input.tabIndex = -1
			input.doc = doc
			input.record = record
			input.col = i
			input.isNew = !!isNew
			if (kind === 'number') {
				input.inputMode = 'numeric'
				input.maxLength = 10
			} else {
				input.maxLength = f.type === 'Long Text' ? 1000 : 255
				// Hidden copy of the text that gives the column its width.
				input.sizer = accEl('span', '', holder)
				input.sizer.setAttribute('aria-hidden', 'true')
				if (isNew && !hinted) {
					input.placeholder = 'New ' + t.name
					hinted = true
				}
				accFitCell(input)
			}
			input.setAttribute('aria-label', f.name + (isNew ? ', new record' : ', record ' + (tr.sectionRowIndex + 1)))
		} else if (isNew && f.type === 'AutoNumber') {
			accEl('td', 'num', tr, '(New)')
		} else {
			accEl('td', kind === 'number' || kind === 'date' ? 'num' : '', tr, v)
		}
	}
	return tr
}

function accBuildNewRow(doc) {
	var record = []
	for (var i = 0; i < doc.table.fields.length; i++) record.push('')
	accBuildRow(doc, record, true)
}

function accFitCell(input) {
	if (input.sizer) input.sizer.textContent = (input.value || input.placeholder) + ' '
}

function accNextId(t, col) {
	var top = 0
	for (var i = 0; i < t.rows.length; i++) top = Math.max(top, parseInt(t.rows[i][col], 10) || 0)
	return String(top + 1)
}

// Shows the AutoNumber a new record will get once typing starts.
function accPreviewId(input) {
	if (!input.isNew) return
	var t = input.doc.table
	var cells = input.parentNode.closest('tr').cells
	for (var i = 0; i < t.fields.length; i++) {
		if (t.fields[i].type === 'AutoNumber') cells[i + 1].textContent = input.value.trim() ? accNextId(t, i) : '(New)'
	}
}

function accAddRecord(input) {
	var doc = input.doc
	var t = doc.table
	var tr = input.parentNode.closest('tr')
	t.rows.push(input.record)
	doc.rows.push(input.record)
	tr.className = ''
	tr.cells[0].textContent = ''
	for (var i = 0; i < t.fields.length; i++) {
		var f = t.fields[i]
		var cell = tr.cells[i + 1]
		if (f.type === 'AutoNumber') {
			input.record[i] = accNextId(t, i)
			cell.textContent = input.record[i]
		}
		var other = cell.querySelector('.acc-cell')
		if (!other) continue
		other.isNew = false
		other.placeholder = ''
		other.setAttribute('aria-label', f.name + ', record ' + doc.rows.length)
		accFitCell(other)
	}
	accBuildNewRow(doc)
	accMarkCell(doc)
	accUpdateCommands()
}

// The last row the cursor can reach.
function accLastRow(doc) {
	return Math.max(0, doc.rows.length - (doc.table.canAdd ? 0 : 1))
}

function accRecButton(bar, icon, label, where) {
	var button = accIconButton('acc-iconbtn', bar, icon, label, accCommandClick)
	button.cmd = { action: 'goRecord', arg: where }
	return button
}

function accMarkCell(arg) {
	var doc = arg && arg.table ? arg : acc.doc
	if (!doc || doc.kind !== 'sheet') return
	var old = doc.el.querySelectorAll('.cur, .whole, .colsel')
	for (var i = 0; i < old.length; i++) old[i].classList.remove('cur', 'whole', 'colsel')
	var n = doc.rows.length
	doc.row = accClamp(doc.row, 0, accLastRow(doc))
	doc.recNo.value = (doc.row + 1) + ' of ' + Math.max(1, n, doc.row + 1)
	doc.recFirst.disabled = doc.recPrev.disabled = doc.row <= 0
	doc.recNext.disabled = doc.row >= accLastRow(doc)
	doc.recLast.disabled = doc.row >= n - 1
	if (!n && !doc.table.canAdd) return
	var tr = doc.body.rows[doc.row]
	tr.classList.add('cur')
	if (doc.table.editable) {
		// Only one cell is a tab stop, so Tab can leave the datasheet.
		if (doc.cellTab) doc.cellTab.tabIndex = -1
		doc.cellTab = accCellInputAt(doc, doc.row, doc.col) || tr.querySelector('.acc-cell')
		doc.cellTab.tabIndex = 0
	}
	if (doc.heads[doc.col + 1]) doc.heads[doc.col + 1].classList.add('cur')
	if (doc.pick === 'row') {
		tr.classList.add('whole')
	} else if (doc.pick === 'col') {
		for (i = 0; i < n; i++) doc.body.rows[i].cells[doc.col + 1].classList.add('colsel')
	} else if (tr.cells[doc.col + 1]) {
		tr.cells[doc.col + 1].classList.add('cur')
		tr.cells[doc.col + 1].scrollIntoView({ block: 'nearest', inline: 'nearest' })
	}
}

function accPickCell(target) {
	var doc = acc.doc
	var cell = target.closest('td, th')
	if (!cell || (!doc.rows.length && !doc.table.canAdd)) return false
	var tr = cell.parentNode
	if (tr.parentNode.tagName === 'THEAD') {
		if (!cell.hasAttribute('data-col')) return false
		doc.col = +cell.getAttribute('data-col')
		doc.pick = 'col'
	} else {
		if (tr.classList.contains('new') && !doc.table.canAdd) return false
		doc.row = tr.sectionRowIndex
		doc.pick = cell.cellIndex ? '' : 'row'
		if (cell.cellIndex) doc.col = cell.cellIndex - 1
	}
	accMarkCell(doc)
	return true
}

function accSheetClick(event) {
	// Leaving a cell with a refused value opens a message.
	if (acc.cellEdit !== event.target) accCommitCell()
	if (acc.dialogs.length) return
	accPickCell(event.target)
}

function accSheetMenu(event) {
	// Leave the browser's own menu for cutting, copying, and pasting.
	if (event.target.classList.contains('acc-cell')) return
	event.preventDefault()
	if (!accPickCell(event.target)) return
	accOpenMenu([
		{ label: 'Sort A to Z', icon: 'sort-alpha-down', color: ACC_BLUE, action: 'sortAsc' },
		{ label: 'Sort Z to A', icon: 'sort-alpha-down-alt', color: ACC_BLUE, action: 'sortDesc' },
		{ label: 'Remove Sort', icon: 'eraser', color: ACC_RED, action: 'sortNone', when: 'sorted' },
		'-',
		{ label: 'Cut', icon: 'scissors' },
		{ label: 'Copy', icon: 'copy' },
		{ label: 'Paste', icon: 'clipboard' }
	], event.clientX, event.clientY)
}

function accSheetKey(event) {
	var doc = acc.doc
	var dir = accArrows[event.key]
	if (event.target.classList.contains('acc-cell')) {
		accCellKey(event)
		return
	}
	if (!doc.rows.length && !doc.table.canAdd) return
	var input = accCellInputAt(doc, doc.row, doc.col)
	if (input && !event.ctrlKey && !event.metaKey && !event.altKey) {
		var typed = event.key.length === 1 && (input.sizer || /^[0-9]$/.test(event.key))
		if (typed || event.key === 'Enter' || event.key === 'F2') {
			event.preventDefault()
			accFocusCell(doc)
			if (typed) {
				acc.cellEdit = input
				input.value = event.key
				input.setSelectionRange(1, 1)
				accFitCell(input)
				accPreviewId(input)
			}
			return
		}
	}
	if (!dir) return
	event.preventDefault()
	doc.pick = ''
	doc.col = accClamp(doc.col + dir[0], 0, doc.table.fields.length - 1)
	doc.row = accClamp(doc.row + dir[1], 0, accLastRow(doc))
	accMarkCell(doc)
	accFocusCell(doc)
}

// Editable cells ----------------------------------------------------------------

function accCellInputAt(doc, row, col) {
	var tr = doc.body.rows[row]
	var cell = tr && tr.cells[col + 1]
	return cell ? cell.querySelector('.acc-cell') : null
}

// Puts the cursor in the current cell when it can be edited.
function accFocusCell(doc) {
	var input = accCellInputAt(doc, doc.row, doc.col)
	if (input) {
		accSelectCell(input)
		input.focus({ preventScroll: true })
		input.select()
	} else if (document.activeElement !== doc.sheet) {
		doc.sheet.focus({ preventScroll: true })
	}
}

function accCellFocus(event) {
	if (event.target.classList.contains('acc-cell')) accSelectCell(event.target)
}

function accSelectCell(input) {
	var doc = input.doc
	doc.row = input.closest('tr').sectionRowIndex
	doc.col = input.col
	doc.pick = ''
	accMarkCell(doc)
}

function accCellInput(event) {
	var input = event.target
	if (!input.classList.contains('acc-cell')) return
	acc.cellEdit = input
	if (input.sizer) {
		accFitCell(input)
	} else {
		var digits = input.value.replace(/[^0-9]/g, '')
		if (digits !== input.value) {
			var at = input.value.substring(0, input.selectionStart).replace(/[^0-9]/g, '').length
			input.value = digits
			input.setSelectionRange(at, at)
		}
	}
	accPreviewId(input)
}

function accShowCell(input) {
	input.value = input.record[input.col]
	accFitCell(input)
	accPreviewId(input)
}

function accCellBlur(event) {
	if (event.target.classList.contains('acc-cell')) accCommitCell(event.target)
}

// Stores what was typed in a cell. Returns false when the value is refused.
function accCommitCell(input) {
	input = input || acc.cellEdit
	if (!input || !input.isConnected) return true
	if (acc.cellEdit === input) acc.cellEdit = null
	var doc = input.doc
	var t = doc.table
	var f = t.fields[input.col]
	var old = input.record[input.col]
	var v = input.value
	if (v === old) return true
	v = v.trim()
	if (input.isNew && v === '') {
		accShowCell(input)
		return true
	}
	if (f.kind === 'number' && v !== '') v = String(parseInt(v, 10))
	var problem = accCellProblem(t, f, v)
	if (problem) {
		accShowCell(input)
		accMessage(problem, 'err').focus = input
		return false
	}
	input.record[input.col] = v
	input.value = v
	accFitCell(input)
	if (input.isNew) accAddRecord(input)
	return true
}

function accCellProblem(t, f, v) {
	if (v === '') return f.required ? ["You must enter a value in the '" + t.name + '.' + f.name + "' field."] : null
	if (f.kind === 'number' && +v > 2147483647) return ["The value you entered isn't valid for this field.", 'Enter a smaller whole number.']
	for (var i = 0; i < acc.rels.length; i++) {
		var r = acc.rels[i]
		var one = r.one.t
		if (!r.enforce || r.many.t !== t || r.many.f !== f) continue
		// Only check against a table whose records are all here.
		if ((!one.rows.length && !one.canAdd) || one.total > one.rows.length) continue
		var found = false
		for (var j = 0; j < one.rows.length && !found; j++) found = one.rows[j][r.one.f.col] === v
		if (!found) {
			return ["You cannot add or change a record because a related record is required in table '" + one.name + "'.",
				'Enter a ' + r.one.f.name + ' that exists in the ' + one.name + ' table.']
		}
	}
	return null
}

// The next or previous editable cell, reading across and then down.
function accNextCell(input, step) {
	var cells = Array.prototype.slice.call(input.doc.body.querySelectorAll('.acc-cell'))
	return cells[cells.indexOf(input) + step] || null
}

function accCellKey(event) {
	var input = event.target
	var doc = input.doc
	var key = event.key
	var dir = accArrows[key]
	var next
	if (key === 'Escape') {
		accShowCell(input)
		input.select()
		return
	}
	if (key === 'Enter' || key === 'Tab') {
		if (!accCommitCell(input)) {
			event.preventDefault()
			event.stopPropagation()
			return
		}
		next = accNextCell(input, event.shiftKey ? -1 : 1)
		if (key === 'Tab' && !next) return
		event.preventDefault()
		if (next) {
			accSelectCell(next)
			next.focus()
			next.select()
		} else {
			input.select()
		}
		return
	}
	if (!dir) return
	if (dir[0] && !event.shiftKey) {
		// Left and right move through the text before leaving the cell.
		var len = input.value.length
		var whole = input.selectionStart === 0 && input.selectionEnd === len
		var edge = dir[0] < 0 ? 0 : len
		if (!whole && (input.selectionStart !== edge || input.selectionEnd !== edge)) return
	} else if (dir[0]) {
		return
	}
	event.preventDefault()
	if (!accCommitCell(input)) return
	accSelectCell(input)
	doc.col = accClamp(doc.col + dir[0], 0, doc.table.fields.length - 1)
	doc.row = accClamp(doc.row + dir[1], 0, accLastRow(doc))
	accMarkCell(doc)
	accFocusCell(doc)
}

function accGoNewRecord() {
	var doc = acc.doc
	if (!accCommitCell()) return
	accSelectCell(doc.body.rows[doc.rows.length].querySelector('.acc-cell'))
	accFocusCell(doc)
}

function accGoRecord(where) {
	var doc = acc.doc
	if (!accCommitCell()) return
	if (where === 'first') doc.row = 0
	if (where === 'prev') doc.row--
	if (where === 'next') doc.row++
	if (where === 'last') doc.row = doc.rows.length - 1
	doc.pick = ''
	accMarkCell(doc)
}

function accRecFocus(event) {
	event.target.select()
}

function accRecKey(event) {
	if (event.key !== 'Enter') return
	var n = parseInt(event.target.value, 10)
	if (!isNaN(n)) acc.doc.row = n - 1
	acc.doc.pick = ''
	accMarkCell(acc.doc)
	event.target.select()
}

function accSelectRecord() {
	acc.doc.pick = 'row'
	accMarkCell(acc.doc)
}

function accFind() {
	acc.doc.search.focus()
	acc.doc.search.select()
}

function accSearch() {
	accSearchFrom(0)
}

function accSearchKey(event) {
	if (event.key === 'Enter') accSearchFrom(1)
}

function accSearchFrom(skip) {
	var doc = acc.doc
	var text = doc.search.value.trim().toLowerCase()
	var cols = doc.table.fields.length
	var total = doc.rows.length * cols
	if (!text || !total) return
	var start = doc.row * cols + doc.col + skip
	for (var i = 0; i < total; i++) {
		var at = (start + i) % total
		var r = Math.floor(at / cols), c = at % cols
		if (String(doc.rows[r][c]).toLowerCase().indexOf(text) >= 0) {
			doc.row = r
			doc.col = c
			doc.pick = ''
			accMarkCell(doc)
			return
		}
	}
	if (skip) accNotice("Microsoft Access can't find the text '" + doc.search.value + "'.")
}

function accSortAsc() { accSort(1) }
function accSortDesc() { accSort(-1) }
function accSortNone() { accSort(0) }

function accSort(dir) {
	var doc = acc.doc
	accCommitCell()
	doc.rows = doc.table.rows.slice()
	doc.sortCol = dir ? doc.col : -1
	doc.sortDir = dir || 1
	if (dir) doc.rows.sort(accCompareRows)
	doc.row = 0
	doc.pick = ''
	accBuildDoc(doc)
	accUpdateCommands()
}

function accCompareRows(a, b) {
	var doc = acc.doc
	var x = a[doc.sortCol], y = b[doc.sortCol]
	var kind = doc.table.fields[doc.sortCol].kind
	var result
	if (x === '' || y === '') result = (x === '' ? 0 : 1) - (y === '' ? 0 : 1)
	else if (kind === 'number') result = x - y
	else if (kind === 'date') result = new Date(x) - new Date(y)
	else result = x.localeCompare(y, undefined, { sensitivity: 'base' })
	return result * doc.sortDir
}

function accRefresh() {
	accBuildDoc(acc.doc)
	accNotice('All records refreshed.')
}

function accBuildDesign(doc) {
	var t = doc.table
	var sheet = accEl('div', 'acc-sheet', doc.el)
	doc.body = accGrid(sheet, ['Field Name', 'Data Type', 'Description (Optional)'])
	for (var i = 0; i < t.fields.length; i++) {
		var f = t.fields[i]
		var tr = accEl('tr', '', doc.body)
		var sel = accEl('th', 'acc-rowsel', tr)
		if (f.pk) accIcon('svg:key', sel)
		accEl('td', '', tr, f.name)
		accEl('td', '', tr, f.type)
		var pair = accPairFor(t, f)
		accEl('td', '', tr, f.pk ? 'Primary key' : (pair && acc.hints ? 'Foreign key to ' + pair.one.t.name : ''))
	}
	doc.body.addEventListener('click', accDesignClick)
	doc.props = accEl('div', 'acc-props', doc.el)
	accShowProps(doc)
}

function accPairFor(t, f) {
	for (var i = 0; i < acc.pairs.length; i++) {
		if (acc.pairs[i].many.t === t && acc.pairs[i].many.f === f) return acc.pairs[i]
	}
	return null
}

function accDesignClick(event) {
	var tr = event.target.closest('tr')
	if (!tr) return
	acc.doc.field = tr.sectionRowIndex
	accShowProps(acc.doc)
}

function accShowProps(doc) {
	var f = doc.table.fields[doc.field]
	doc.props.textContent = ''
	accEl('h3', '', doc.props, 'Field Properties')
	if (!f) return
	for (var i = 0; i < doc.body.rows.length; i++) doc.body.rows[i].classList.toggle('cur', i === doc.field)
	doc.body.rows[doc.field].classList.add('whole')
	var props = []
	if (f.kind === 'number') props.push(['Field Size', f.type === 'Currency' ? 'Currency' : 'Long Integer'])
	if (f.type === 'Short Text') props.push(['Field Size', '255'])
	if (f.type === 'AutoNumber') props.push(['New Values', 'Increment'])
	props.push(['Format', ''], ['Caption', ''])
	if (f.type !== 'AutoNumber') props.push(['Required', f.required ? 'Yes' : 'No'])
	props.push(['Indexed', f.pk ? 'Yes (No Duplicates)' : 'No'])
	var body = accEl('tbody', '', accEl('table', 'acc-grid', doc.props))
	for (i = 0; i < props.length; i++) {
		var tr = accEl('tr', '', body)
		accEl('td', '', tr, props[i][0])
		accEl('td', '', tr, props[i][1])
	}
}

// ---------------------------------------------------------------------------
// Start up
// ---------------------------------------------------------------------------

function accDocumentDown(event) {
	if (!acc.menu) return
	if (acc.menu.contains(event.target)) return
	if (acc.menu.owner && acc.menu.owner.contains(event.target)) return
	accCloseMenu()
}

function accDocumentKey(event) {
	if (acc.menu && accMenuKey(event)) return
	if (acc.dialogs.length) {
		accDialogKey(event)
		return
	}
	if (event.key === 'Escape' && acc.drag) {
		accEndDrag()
		return
	}
	if (event.key === 'F1') {
		event.preventDefault()
		accHelp()
		return
	}
	if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
		event.preventDefault()
		accSave()
		return
	}
	if (event.target.tagName === 'INPUT' || !acc.doc || acc.doc.kind !== 'rel' || !acc.selRel) return
	if (event.key === 'Delete' || event.key === 'Backspace') {
		event.preventDefault()
		accAskDelete(acc.selRel)
	} else if (event.key === 'Enter' && event.target === acc.scroller) {
		event.preventDefault()
		accOpenEdit(acc.selRel)
	}
}

function accFitHeight() {
	var top = acc.root.getBoundingClientRect().top + window.scrollY
	acc.root.style.height = Math.max(460, window.innerHeight - top) + 'px'
}

function accResize() {
	accCloseMenu()
	accFitHeight()
	accUpdateScroll()
	if (acc.doc && acc.doc.kind === 'rel') accFitCanvas()
}

function accInit() {
	accLoadModel()
	accBuildHeader()
	accBuildWork()
	accBuildRelDoc()
	document.addEventListener('pointerdown', accDocumentDown, true)
	document.addEventListener('keydown', accDocumentKey)
	document.addEventListener('pointermove', accDragMove)
	document.addEventListener('pointerup', accDragUp)
	document.addEventListener('pointercancel', accEndDrag)
	window.addEventListener('resize', accResize)
	window.addEventListener('load', accUpdateScroll)
	accFitHeight()
	if (window.innerWidth < 760) accSetNav(false)
	if (acc.tables.length) accOpenRelationships()
	else accActivate(null)
}

accInit()
