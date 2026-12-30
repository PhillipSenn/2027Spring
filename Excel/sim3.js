// ---------------------------------------------------------------------------
// Ribbon and menu contents
//
// Each tab holds groups, and each group holds commands.
//   { label, icon, color, menu }   a large button
//   { stack: [ ... ] }             small buttons stacked vertically
//   { rows: [ [ ... ], [ ... ] ] } rows of small buttons
// Small buttons accept `iconOnly: true` to hide the label and `box: width`
// to look like a drop-down box. `check` draws a check box.
// `wide` gives a large button more room and `boxed` frames its icon.
// `action` names an entry in simActions to run when the command is chosen.
// `icon` is a Bootstrap Icons name, or literal text when it starts with "=".
//
// Menu entries:
//   'Text'                    a command
//   '-'                       a divider
//   '#Text'                   a heading
//   { label, menu: [ ... ] }  a nested submenu
//   { label, action }         a command that runs an entry in simActions
//   { colors: [ ... ] }       a color palette
// ---------------------------------------------------------------------------

var simPalette = { colors: [
	'#ffffff', '#000000', '#e7e6e6', '#44546a', '#4472c4', '#ed7d31', '#a5a5a5', '#ffc000', '#5b9bd5', '#70ad47',
	'#f2f2f2', '#7f7f7f', '#d0cece', '#d6dce4', '#d9e1f2', '#fce4d6', '#ededed', '#fff2cc', '#ddebf7', '#e2efda',
	'#d9d9d9', '#595959', '#aeaaaa', '#acb9ca', '#b4c6e7', '#f8cbad', '#dbdbdb', '#ffe699', '#bdd7ee', '#c6e0b4',
	'#bfbfbf', '#3f3f3f', '#757171', '#8497b0', '#8ea9db', '#f4b084', '#c9c9c9', '#ffd966', '#9bc2e6', '#a9d08e',
	'#a6a6a6', '#262626', '#3a3838', '#333f4f', '#305496', '#c65911', '#7b7b7b', '#bf8f00', '#2f75b5', '#548235'
] }
var simStandardColors = { colors: [
	'#c00000', '#ff0000', '#ffc000', '#ffff00', '#92d050', '#00b050', '#00b0f0', '#0070c0', '#002060', '#7030a0'
] }

var simAutoSum = ['Sum', 'Average', 'Count Numbers', 'Max', 'Min', '-', 'More Functions...']
var simColumnCharts = ['#2-D Column', 'Clustered Column', 'Stacked Column', '100% Stacked Column',
	'#2-D Bar', 'Clustered Bar', 'Stacked Bar', '100% Stacked Bar', '-', 'More Column Charts...']
var simLineCharts = ['#2-D Line', 'Line', 'Stacked Line', '100% Stacked Line', 'Line with Markers',
	'Stacked Line with Markers', '#2-D Area', 'Area', 'Stacked Area', '100% Stacked Area', '-', 'More Line Charts...']
var simPieCharts = ['#2-D Pie', 'Pie', '#Doughnut', 'Doughnut', '-', 'More Pie Charts...']
var simShareMenu = ['Share...', 'Copy Link', 'Copy Link to this Sheet', '-', 'Manage Access']
var simSortMenu = ['Sort Ascending', 'Sort Descending', 'Custom Sort...', '-', 'Filter', 'Clear', 'Reapply']

var simFileMenu = [
	{ label: 'New', icon: 'file-earmark', menu: ['New Blank Workbook', 'Browse Templates'] },
	{ label: 'Open', icon: 'folder2-open', menu: ['#Recent', 'Book 1', 'Book 2', '-', 'Open files from this device'] },
	{ label: 'Share', icon: 'share', menu: ['Share with People', 'Copy Link', 'Copy Link to this Sheet'] },
	{ label: 'Create a Copy', icon: 'copy', menu: ['Create a copy online', 'Download a Copy'] },
	{ label: 'Export', icon: 'box-arrow-up-right', menu: ['Download as PDF', 'Download as CSV UTF-8', 'Download as CSV', 'Download as ODS'] },
	{ label: 'Print', icon: 'printer', menu: ['Print'] },
	{ label: 'Rename', icon: 'input-cursor-text' },
	{ label: 'Move File', icon: 'folder-symlink' },
	{ label: 'Info', icon: 'info-circle', menu: ['Version History', 'Protect Workbook', 'Always open read-only'] },
	{ label: 'Options', icon: 'gear', menu: ['Regional Settings', 'Calculation Options'] }
]

var simRibbon = [
	{ name: 'Home', groups: [
		{ name: 'Undo', items: [
			{ stack: [
				{ label: 'Undo', icon: 'arrow-counterclockwise', iconOnly: true },
				{ label: 'Redo', icon: 'arrow-clockwise', iconOnly: true }
			] }
		] },
		{ name: 'Clipboard', items: [
			{ label: 'Paste', icon: 'clipboard-fill', color: '#e8a317', menu: [
				{ label: 'Paste', action: 'paste' }, 'Paste Special...', '-',
				{ label: 'Values Only', action: 'pasteValues' }, { label: 'Formulas Only', action: 'paste' }, 'Formatting Only', 'Link to Source', 'Transpose Rows and Columns'
			] },
			{ stack: [
				{ label: 'Cut', icon: 'scissors', color: '#c4314b' },
				{ label: 'Copy', icon: 'copy', action: 'copy' },
				{ label: 'Format Painter', icon: 'brush', color: '#d9822b' }
			] }
		] },
		{ name: 'Font', items: [
			{ rows: [
				[
					{ label: 'Calibri (Body)', box: 104, menu: ['#Theme Fonts', 'Calibri Light (Headings)', 'Calibri (Body)',
						'#All Fonts', 'Aptos', 'Arial', 'Calibri', 'Cambria', 'Candara', 'Consolas', 'Constantia', 'Corbel',
						'Courier New', 'Georgia', 'Segoe UI', 'Tahoma', 'Times New Roman', 'Trebuchet MS', 'Verdana'] },
					{ label: '11', box: 44, menu: ['8', '9', '10', '11', '12', '14', '16', '18', '20', '22', '24', '26', '28', '36', '48', '72'] },
					{ label: 'Increase Font Size', icon: '=A\u2191', iconOnly: true },
					{ label: 'Decrease Font Size', icon: '=A\u2193', iconOnly: true }
				],
				[
					{ label: 'Bold', icon: 'type-bold', iconOnly: true },
					{ label: 'Italic', icon: 'type-italic', iconOnly: true },
					{ label: 'Underline', icon: 'type-underline', iconOnly: true },
					{ label: 'Double Underline', icon: '=D\u0333', iconOnly: true },
					{ label: 'Strikethrough', icon: 'type-strikethrough', iconOnly: true },
					{ label: 'Borders', icon: 'border-bottom', iconOnly: true, menu: [
						'#Borders', 'Bottom Border', 'Top Border', 'Left Border', 'Right Border', '-',
						'No Border', 'All Borders', 'Outside Borders', 'Thick Outside Borders', '-',
						'Bottom Double Border', 'Thick Bottom Border', 'Top and Bottom Border', 'Top and Thick Bottom Border',
						'Top and Double Bottom Border', '-',
						{ label: 'Border Color', icon: 'pencil', menu: ['Automatic', '#Theme Colors', simPalette, '#Standard Colors', simStandardColors] },
						{ label: 'Border Style', icon: 'border-style', menu: ['Solid', 'Dashed', 'Dotted', 'Dash Dot', 'Double'] }
					] },
					{ label: 'Fill Color', icon: 'paint-bucket', color: '#d4a800', iconOnly: true, menu: [
						'#Theme Colors', simPalette, '#Standard Colors', simStandardColors, '-', 'No Fill', 'More Colors...'
					] },
					{ label: 'Font Color', icon: '=A', color: '#d13438', iconOnly: true, menu: [
						'Automatic', '#Theme Colors', simPalette, '#Standard Colors', simStandardColors, '-', 'More Colors...'
					] }
				]
			] }
		] },
		{ name: 'Alignment', items: [
			{ rows: [
				[
					{ label: 'Top Align', icon: 'align-top', iconOnly: true },
					{ label: 'Middle Align', icon: 'align-middle', iconOnly: true },
					{ label: 'Bottom Align', icon: 'align-bottom', iconOnly: true }
				],
				[
					{ label: 'Align Left', icon: 'text-left', iconOnly: true },
					{ label: 'Center', icon: 'text-center', iconOnly: true },
					{ label: 'Align Right', icon: 'text-right', iconOnly: true }
				],
				[
					{ label: 'Decrease Indent', icon: 'text-indent-left', iconOnly: true },
					{ label: 'Increase Indent', icon: 'text-indent-right', iconOnly: true },
					{ label: 'Orientation', icon: '=ab\u2197', color: '#0f6cbd', iconOnly: true, menu: [
						'Angle Counterclockwise', 'Angle Clockwise', 'Vertical Text', 'Rotate Text Up', 'Rotate Text Down', '-', 'Format Cell Alignment'
					] }
				]
			] },
			{ stack: [
				{ label: 'Wrap Text', icon: 'text-wrap', color: '#0f6cbd' },
				{ label: 'Merge & Center', icon: 'arrows-collapse', color: '#0f6cbd', menu: [
					'Merge & Center', 'Merge Across', 'Merge Cells', 'Unmerge Cells'
				] }
			] }
		] },
		{ name: 'Number', items: [
			{ rows: [
				[
					{ label: 'General', box: 112, menu: ['General', 'Number', 'Currency', 'Accounting', 'Short Date', 'Long Date',
						'Time', 'Percentage', 'Fraction', 'Scientific', 'Text', '-', 'More Number Formats...'] }
				],
				[
					{ label: 'Accounting Number Format', icon: 'cash', iconOnly: true, menu: [
						'$ English (United States)', '\u00a3 English (United Kingdom)', '\u20ac Euro (\u20ac 123)', '\u00a5 Chinese (PRC)', '-', 'More Accounting Formats...'
					] },
					{ label: 'Percent Style', icon: 'percent', iconOnly: true },
					{ label: 'Comma Style', icon: '=,', iconOnly: true },
					{ label: 'Increase Decimal', icon: '=.00', color: '#0f6cbd', iconOnly: true },
					{ label: 'Decrease Decimal', icon: '=.0', color: '#0f6cbd', iconOnly: true }
				]
			] }
		] },
		{ name: 'Styles', items: [
			{ label: 'Conditional Formatting', wide: true, icon: 'layout-text-sidebar-reverse', color: '#c4314b', menu: [
				{ label: 'Highlight Cells Rules', icon: 'chevron-bar-right', menu: ['Greater Than...', 'Less Than...', 'Between...', 'Equal To...', 'Text that Contains...', 'A Date Occurring...', 'Duplicate Values...'] },
				{ label: 'Top/Bottom Rules', icon: 'arrow-bar-up', menu: ['Top 10 Items...', 'Top 10%...', 'Bottom 10 Items...', 'Bottom 10%...', 'Above Average...', 'Below Average...'] },
				{ label: 'Data Bars', icon: 'bar-chart-steps', menu: ['#Gradient Fill', 'Blue Data Bar', 'Green Data Bar', 'Red Data Bar', 'Orange Data Bar', '#Solid Fill', 'Blue Data Bar', 'Green Data Bar', 'Red Data Bar', 'Orange Data Bar'] },
				{ label: 'Color Scales', icon: 'palette', menu: ['Green - Yellow - Red', 'Red - Yellow - Green', 'Green - White - Red', 'Blue - White - Red', 'White - Red', 'Green - White'] },
				{ label: 'Icon Sets', icon: 'stoplights', menu: ['#Directional', '3 Arrows', '4 Arrows', '5 Arrows', '#Shapes', '3 Traffic Lights', '3 Signs', '#Indicators', '3 Symbols', '3 Flags'] },
				'-', 'New Rule...',
				{ label: 'Clear Rules', icon: 'eraser', menu: ['Clear Rules from Selected Cells', 'Clear Rules from Entire Sheet'] },
				'Manage Rules...'
			] },
			{ label: 'Format As Table', icon: 'table', color: '#0f6cbd', menu: [
				'#Light', 'Light Blue', 'Light Orange', 'Light Green', '#Medium', 'Medium Blue', 'Medium Orange', 'Medium Green',
				'#Dark', 'Dark Blue', 'Dark Orange', 'Dark Green'
			] },
			{ label: 'Cell Styles', icon: 'grid-1x2', color: '#107c41', menu: [
				'#Good, Bad and Neutral', 'Normal', 'Bad', 'Good', 'Neutral',
				'#Data and Model', 'Calculation', 'Check Cell', 'Explanatory Text', 'Input', 'Linked Cell', 'Note', 'Output', 'Warning Text',
				'#Titles and Headings', 'Heading 1', 'Heading 2', 'Heading 3', 'Heading 4', 'Title', 'Total'
			] }
		] },
		{ name: 'Cells', items: [
			{ label: 'Insert', icon: 'plus-square', color: '#107c41', menu: [
				{ label: 'Insert Cells', icon: 'plus-square', menu: ['Insert Cells & Shift Right', 'Insert Cells & Shift Down'] },
				'Insert Sheet Rows', 'Insert Sheet Columns', 'Insert Sheet'
			] },
			{ label: 'Delete', icon: 'x-square', color: '#c4314b', menu: [
				{ label: 'Delete Cells', icon: 'x-square', menu: ['Delete Cells & Shift Left', 'Delete Cells & Shift Up'] },
				'Delete Sheet Rows', 'Delete Sheet Columns', 'Delete Sheet'
			] },
			{ label: 'Format', icon: 'bounding-box', color: '#0f6cbd', menu: [
				'#Cell Size', 'Row Height...', 'AutoFit Row Height', 'Column Width...', 'AutoFit Column Width',
				'#Visibility',
				{ label: 'Hide & Unhide', icon: 'eye-slash', menu: ['Hide Rows', 'Hide Columns', 'Hide Sheet', '-', 'Unhide Rows', 'Unhide Columns', 'Unhide Sheet...'] },
				'#Organize Sheets', 'Rename Sheet', 'Reorder Sheet...', 'Duplicate Sheet',
				{ label: 'Tab Color', icon: 'paint-bucket', menu: ['#Theme Colors', simPalette, '#Standard Colors', simStandardColors, '-', 'No Color'] },
				'#Protection', 'Lock Cell', 'Format Cells...'
			] }
		] },
		{ name: 'Editing', items: [
			{ stack: [
				{ label: 'AutoSum', icon: '=\u03a3', menu: simAutoSum },
				{ label: 'Clear', icon: 'eraser', color: '#c4314b', menu: ['Clear All', 'Clear Formats', 'Clear Contents', 'Clear Comments', 'Remove Hyperlinks'] }
			] },
			{ label: 'Sort & Filter', icon: 'filter', menu: simSortMenu },
			{ label: 'Find & Select', icon: 'search', menu: ['Find...', 'Replace...', 'Go To...', 'Selection Pane...'] }
		] }
	] },

	{ name: 'Insert', groups: [
		{ name: 'Tables', items: [
			{ label: 'PivotTable', icon: 'grid-1x2-fill', color: '#107c41' },
			{ label: 'Table', icon: 'table', color: '#0f6cbd' },
			{ label: 'Forms', icon: 'ui-checks', color: '#038387', menu: ['New Form'] }
		] },
		{ name: 'Controls', items: [
			{ label: 'Checkbox', icon: 'check-square', color: '#107c41' }
		] },
		{ name: 'Illustrations', items: [
			{ label: 'Pictures', icon: 'image', color: '#0f6cbd', menu: [
				{ label: 'Place in Cell', icon: 'border-all', menu: ['This Device...', 'Stock Images...', 'Bing Pictures...'] },
				{ label: 'Place over Cells', icon: 'images', menu: ['This Device...', 'Stock Images...', 'Bing Pictures...'] }
			] },
			{ label: 'Shapes', icon: 'circle-square', color: '#0f6cbd', menu: [
				'#Lines', 'Line', 'Arrow', '#Rectangles', 'Rectangle', 'Rounded Rectangle',
				'#Basic Shapes', 'Oval', 'Triangle', 'Diamond', '#Block Arrows', 'Right Arrow', 'Left Arrow', 'Up Arrow', 'Down Arrow',
				'#Stars and Banners', '5-Point Star', '#Callouts', 'Speech Bubble'
			] }
		] },
		{ name: 'Charts', items: [
			{ label: 'Column', icon: 'bar-chart-fill', color: '#0f6cbd', menu: simColumnCharts },
			{ label: 'Line', icon: 'graph-up', color: '#0f6cbd', menu: simLineCharts },
			{ label: 'Pie', icon: 'pie-chart-fill', color: '#0f6cbd', menu: simPieCharts },
			{ rows: [
				[
					{ label: 'Hierarchy Chart', icon: 'grid-1x2', color: '#0f6cbd', iconOnly: true, menu: ['Treemap', 'Sunburst', '-', 'More Hierarchy Charts...'] },
					{ label: 'Statistic Chart', icon: 'bar-chart-line', color: '#0f6cbd', iconOnly: true, menu: ['Histogram', 'Pareto', 'Box and Whisker', '-', 'More Statistical Charts...'] },
					{ label: 'Waterfall Chart', icon: 'bar-chart-steps', color: '#0f6cbd', iconOnly: true, menu: ['Waterfall', 'Funnel', 'Stock', 'Surface', 'Radar', '-', 'More Stock Charts...'] }
				],
				[
					{ label: 'Scatter Chart', icon: 'grip-horizontal', color: '#0f6cbd', iconOnly: true, menu: ['Scatter', 'Scatter with Smooth Lines', 'Scatter with Straight Lines', 'Bubble', '-', 'More Scatter Charts...'] },
					{ label: 'Combo Chart', icon: 'file-bar-graph', color: '#0f6cbd', iconOnly: true, menu: ['Clustered Column - Line', 'Clustered Column - Line on Secondary Axis', 'Stacked Area - Clustered Column', '-', 'More Combo Charts...'] },
					{ label: 'Map Chart', icon: 'globe-americas', color: '#0f6cbd', iconOnly: true, menu: ['Filled Map', '-', 'More Map Charts...'] }
				]
			] }
		] },
		{ name: 'Sparklines', items: [
			{ label: 'Sparklines', icon: 'activity', color: '#0f6cbd', menu: ['Line', 'Column', 'Win/Loss'] }
		] },
		{ name: 'Filters', items: [
			{ label: 'Slicer', icon: 'funnel', color: '#0f6cbd' }
		] },
		{ name: 'Links', items: [
			{ label: 'Link', icon: 'link-45deg', color: '#0f6cbd', menu: ['Insert Link...'] }
		] },
		{ name: 'Comments', items: [
			{ label: 'New Comment', icon: 'chat-left-text', color: '#8764b8' }
		] },
		{ name: 'Text', items: [
			{ label: 'Text Box', icon: 'textarea-t' }
		] },
		{ name: 'Symbols', items: [
			{ label: 'Symbol', icon: '=\u03a9', menu: ['\u00a9 Copyright', '\u00ae Registered', '\u2122 Trademark', '\u20ac Euro', '\u00a3 Pound', '\u00b1 Plus-Minus', '\u2260 Not Equal To', '-', 'More Symbols...'] }
		] },
		{ name: 'Add-ins', items: [
			{ label: 'Add-ins', icon: 'grid', color: '#c4314b' }
		] }
	] },

	{ name: 'Share', groups: [
		{ name: 'Share', items: [
			{ label: 'Share with People', icon: 'people', color: '#107c41' },
			{ label: 'Copy Link', icon: 'link-45deg', color: '#0f6cbd' },
			{ label: 'Copy Link to this Sheet', icon: 'file-earmark-spreadsheet', color: '#0f6cbd' },
			{ label: 'Manage Access', icon: 'person-gear' }
		] }
	] },

	{ name: 'Page Layout', groups: [
		{ name: 'Page Setup', items: [
			{ label: 'Page Setup', icon: 'file-earmark-ruled', color: '#0f6cbd' },
			{ label: 'Margins', icon: 'border-outer', color: '#0f6cbd', menu: ['Normal', 'Wide', 'Narrow', '-', 'Custom Margins...'] },
			{ label: 'Orientation', icon: 'file-earmark', color: '#0f6cbd', menu: ['Portrait', 'Landscape'] },
			{ label: 'Size', icon: 'aspect-ratio', color: '#0f6cbd', menu: ['Letter', 'Tabloid', 'Legal', 'Statement', 'Executive', 'A3', 'A4', 'A5', '-', 'More Paper Sizes...'] },
			{ label: 'Print Area', icon: 'printer', menu: ['Set Print Area', 'Clear Print Area'] },
			{ label: 'Breaks', icon: 'file-earmark-break', color: '#0f6cbd', menu: ['Insert Page Break', 'Remove Page Break', 'Reset All Page Breaks'] }
		] },
		{ name: 'Scale to Fit', items: [
			{ stack: [
				{ label: 'Width: Automatic', box: 150, menu: ['Automatic', '1 page', '2 pages', '3 pages', '4 pages', '5 pages', '-', 'More Pages...'] },
				{ label: 'Height: Automatic', box: 150, menu: ['Automatic', '1 page', '2 pages', '3 pages', '4 pages', '5 pages', '-', 'More Pages...'] },
				{ label: 'Scale: 100%', box: 150 }
			] }
		] },
		{ name: 'Sheet Options', items: [
			{ stack: [
				{ label: 'Gridlines', heading: true },
				{ label: 'View', check: true },
				{ label: 'Print', check: false }
			] },
			{ stack: [
				{ label: 'Headings', heading: true },
				{ label: 'View', check: true },
				{ label: 'Print', check: false }
			] }
		] },
		{ name: 'Arrange', items: [
			{ label: 'Bring Forward', icon: 'layer-forward', color: '#0f6cbd', menu: ['Bring Forward', 'Bring to Front'] },
			{ label: 'Send Backward', icon: 'layer-backward', color: '#0f6cbd', menu: ['Send Backward', 'Send to Back'] },
			{ label: 'Selection Pane', icon: 'layers' }
		] }
	] },

	{ name: 'Formulas', groups: [
		{ name: 'Function Library', items: [
			{ label: 'Insert Function', icon: '=fx' },
			{ label: 'AutoSum', icon: '=\u03a3', menu: simAutoSum },
			{ label: 'Financial', icon: 'cash-coin', color: '#107c41', menu: ['ACCRINT', 'CUMIPMT', 'CUMPRINC', 'DB', 'DDB', 'EFFECT', 'FV', 'IPMT', 'IRR', 'NOMINAL', 'NPER', 'NPV', 'PMT', 'PPMT', 'PV', 'RATE', 'SLN', 'XIRR', 'XNPV', '-', 'Insert Function...'] },
			{ label: 'Logical', icon: 'question-square', color: '#c4314b', menu: ['AND', 'FALSE', 'IF', 'IFERROR', 'IFNA', 'IFS', 'NOT', 'OR', 'SWITCH', 'TRUE', 'XOR', '-', 'Insert Function...'] },
			{ label: 'Text', icon: '=A', color: '#0f6cbd', boxed: true, menu: ['CONCAT', 'CONCATENATE', 'EXACT', 'FIND', 'LEFT', 'LEN', 'LOWER', 'MID', 'PROPER', 'REPLACE', 'RIGHT', 'SEARCH', 'SUBSTITUTE', 'TEXT', 'TEXTJOIN', 'TRIM', 'UPPER', 'VALUE', '-', 'Insert Function...'] },
			{ label: 'Date & Time', icon: 'clock', color: '#ca5010', menu: ['DATE', 'DATEDIF', 'DAY', 'DAYS', 'EDATE', 'EOMONTH', 'HOUR', 'MINUTE', 'MONTH', 'NETWORKDAYS', 'NOW', 'SECOND', 'TIME', 'TODAY', 'WEEKDAY', 'WEEKNUM', 'WORKDAY', 'YEAR', '-', 'Insert Function...'] },
			{ label: 'Lookup & Reference', icon: 'search', color: '#616161', boxed: true, menu: ['CHOOSE', 'COLUMN', 'FILTER', 'HLOOKUP', 'INDEX', 'INDIRECT', 'LOOKUP', 'MATCH', 'OFFSET', 'ROW', 'ROWS', 'SORT', 'TRANSPOSE', 'UNIQUE', 'VLOOKUP', 'XLOOKUP', 'XMATCH', '-', 'Insert Function...'] },
			{ label: 'Math & Trig', icon: '=\u03b8', color: '#107c41', boxed: true, menu: ['ABS', 'CEILING', 'FLOOR', 'INT', 'MOD', 'PI', 'POWER', 'PRODUCT', 'RAND', 'RANDBETWEEN', 'ROUND', 'ROUNDDOWN', 'ROUNDUP', 'SQRT', 'SUBTOTAL', 'SUM', 'SUMIF', 'SUMIFS', 'SUMPRODUCT', '-', 'Insert Function...'] },
			{ label: 'More Functions', icon: 'book', menu: [
				{ label: 'Statistical', icon: 'bar-chart', menu: ['AVERAGE', 'AVERAGEIF', 'COUNT', 'COUNTA', 'COUNTBLANK', 'COUNTIF', 'COUNTIFS', 'LARGE', 'MAX', 'MEDIAN', 'MIN', 'MODE.SNGL', 'RANK.EQ', 'SMALL', 'STDEV.S'] },
				{ label: 'Engineering', icon: 'gear', menu: ['BIN2DEC', 'BITAND', 'CONVERT', 'DEC2BIN', 'DEC2HEX', 'DELTA', 'HEX2DEC'] },
				{ label: 'Cube', icon: 'box', menu: ['CUBEKPIMEMBER', 'CUBEMEMBER', 'CUBERANKEDMEMBER', 'CUBESET', 'CUBEVALUE'] },
				{ label: 'Information', icon: 'info-circle', menu: ['CELL', 'ISBLANK', 'ISERROR', 'ISEVEN', 'ISFORMULA', 'ISNA', 'ISNUMBER', 'ISODD', 'ISTEXT', 'NA', 'TYPE'] },
				{ label: 'Compatibility', icon: 'puzzle', menu: ['MODE', 'PERCENTILE', 'RANK', 'STDEV', 'VAR'] },
				{ label: 'Web', icon: 'globe', menu: ['ENCODEURL', 'FILTERXML', 'WEBSERVICE'] },
				{ label: 'Database', icon: 'database', menu: ['DAVERAGE', 'DCOUNT', 'DGET', 'DMAX', 'DMIN', 'DSUM'] }
			] }
		] },
		{ name: 'Name Manager', items: [
			{ label: 'Name Manager', icon: 'tag', color: '#0f6cbd' }
		] },
		{ name: 'Formula Auditing', items: [
			{ label: 'Show Formulas', icon: '=fx' }
		] },
		{ name: 'Calculation', items: [
			{ label: 'Calculation Options', icon: 'calculator', menu: ['Automatic', 'Automatic Except for Data Tables', 'Manual'] },
			{ stack: [
				{ label: 'Calculate Workbook', icon: 'calculator' },
				{ label: 'Calculate Sheet', icon: 'file-earmark-spreadsheet', color: '#0f6cbd' }
			] }
		] }
	] },

	{ name: 'Data', groups: [
		{ name: 'Get & Transform Data', items: [
			{ label: 'Get Data', icon: 'database-down', color: '#0f6cbd', menu: [
				{ label: 'From File', icon: 'file-earmark', menu: ['From Excel Workbook', 'From Text/CSV', 'From XML', 'From JSON'] },
				{ label: 'From Database', icon: 'database', menu: ['From SQL Server Database', 'From Azure SQL Database'] },
				{ label: 'From Other Sources', icon: 'globe', menu: ['From Web', 'From OData Feed', 'Blank Query'] },
				'-', 'Launch Power Query Editor...'
			] }
		] },
		{ name: 'Queries & Connections', items: [
			{ label: 'Refresh All', icon: 'arrow-repeat', color: '#107c41', menu: ['Refresh All', 'Refresh'] },
			{ label: 'Queries & Connections', icon: 'hdd-network', color: '#0f6cbd' }
		] },
		{ name: 'Data Types', items: [
			{ label: 'Data Types', icon: 'bank', color: '#8764b8', menu: ['Stocks', 'Currencies', 'Geography'] }
		] },
		{ name: 'Sort & Filter', items: [
			{ stack: [
				{ label: 'Sort Ascending', icon: 'sort-alpha-down' },
				{ label: 'Sort Descending', icon: 'sort-alpha-down-alt' }
			] },
			{ label: 'Custom Sort', icon: 'sort-down', color: '#0f6cbd' },
			{ label: 'Filter', icon: 'funnel' },
			{ stack: [
				{ label: 'Clear', icon: 'funnel-fill', color: '#c4314b' },
				{ label: 'Reapply', icon: 'arrow-clockwise', color: '#0f6cbd' }
			] }
		] },
		{ name: 'Data Tools', items: [
			{ label: 'Text to Columns', icon: 'layout-split', color: '#0f6cbd' },
			{ label: 'Flash Fill', icon: 'lightning-charge', color: '#d9822b' },
			{ label: 'Remove Duplicates', icon: 'x-square', color: '#c4314b' },
			{ label: 'Data Validation', icon: 'check2-circle', color: '#107c41', menu: ['Data Validation...', 'Circle Invalid Data', 'Clear Validation Circles'] },
			{ label: 'Clean Data', icon: 'stars', color: '#107c41' }
		] },
		{ name: 'Outline', items: [
			{ label: 'Group', icon: 'node-plus', color: '#107c41', menu: ['Group Rows', 'Group Columns'] },
			{ label: 'Ungroup', icon: 'node-minus', color: '#c4314b', menu: ['Ungroup Rows', 'Ungroup Columns'] },
			{ stack: [
				{ label: 'Show Detail', icon: 'plus-square', color: '#107c41' },
				{ label: 'Hide Detail', icon: 'dash-square', color: '#c4314b' }
			] }
		] }
	] },

	{ name: 'Review', groups: [
		{ name: 'Proofing', items: [
			{ label: 'Spelling', icon: 'spellcheck', color: '#0f6cbd', menu: ['Spelling', 'Proofing Settings...'] },
			{ label: 'Workbook Statistics', icon: '123', color: '#0f6cbd' }
		] },
		{ name: 'Performance', items: [
			{ label: 'Check Performance', icon: 'speedometer2', color: '#107c41' }
		] },
		{ name: 'Accessibility', items: [
			{ label: 'Check Accessibility', icon: 'universal-access', color: '#0f6cbd' }
		] },
		{ name: 'Changes', items: [
			{ label: 'Show Changes', icon: 'clock-history', color: '#0f6cbd' }
		] },
		{ name: 'Comments', items: [
			{ label: 'New Comment', icon: 'chat-left-text', color: '#8764b8' },
			{ stack: [
				{ label: 'Delete Comment', icon: 'x-circle', color: '#c4314b' },
				{ label: 'Previous Comment', icon: 'arrow-left' },
				{ label: 'Next Comment', icon: 'arrow-right' }
			] },
			{ label: 'Show Comments', icon: 'chat-left-dots', color: '#8764b8' }
		] },
		{ name: 'Notes', items: [
			{ label: 'Notes', icon: 'sticky', color: '#d4a800', menu: ['New Note', '-', 'Previous Note', 'Next Note', '-', 'Show/Hide Note', 'Show All Notes', '-', 'Convert to Comments'] }
		] },
		{ name: 'Protection', items: [
			{ label: 'Manage Protection', icon: 'shield-lock', color: '#d9822b' },
			{ label: 'Pause Protection', icon: 'pause-circle' }
		] }
	] },

	{ name: 'View', groups: [
		{ name: 'Sheet View', items: [
			{ stack: [
				{ label: 'Sheet View', heading: true },
				{ label: 'Default', box: 110, menu: ['Default', '-', 'New Sheet View'] }
			] },
			{ stack: [
				{ label: 'Keep', icon: 'floppy' },
				{ label: 'Exit', icon: 'box-arrow-right' }
			] },
			{ stack: [
				{ label: 'New', icon: 'plus-lg', color: '#107c41' },
				{ label: 'Options', icon: 'list-ul' }
			] }
		] },
		{ name: 'Show', items: [
			{ label: 'Navigation', icon: 'list-nested', color: '#0f6cbd' },
			{ stack: [
				{ label: 'Gridlines', check: true },
				{ label: 'Headings', check: true },
				{ label: 'Formula Bar', check: true }
			] }
		] },
		{ name: 'Zoom', items: [
			{ label: 'Zoom', icon: 'zoom-in', color: '#0f6cbd', menu: ['200%', '100%', '75%', '50%', '25%', '-', 'Custom...'] },
			{ label: '100%', icon: 'search' },
			{ label: 'Full Screen', icon: 'fullscreen' }
		] },
		{ name: 'Window', items: [
			{ label: 'Freeze Panes', icon: 'window-sidebar', color: '#0f6cbd', menu: ['Freeze Panes', 'Freeze Top Row', 'Freeze First Column'] },
			{ label: 'Focus Cell', icon: 'plus-square-dotted', color: '#107c41', menu: [
				'Focus Cell',
				{ label: 'Focus Cell Color', icon: 'palette', menu: [simStandardColors] },
				'Show Auto-Highlight'
			] }
		] },
		{ name: 'Dark Mode', items: [
			{ label: 'Switch Background', icon: 'circle-half' }
		] }
	] },

	{ name: 'Automate', groups: [
		{ name: 'Scripting Tools', items: [
			{ label: 'New Script', icon: 'file-earmark-code', color: '#107c41', menu: ['Create in Code Editor', 'Create from Recording'] },
			{ label: 'View Scripts', icon: 'code-square', color: '#107c41', menu: ['Recent Scripts', 'Scripts from This Workbook', 'Samples'] },
			{ label: 'Automate a Task', icon: 'lightning-charge', color: '#0f6cbd' }
		] },
		{ name: 'Office Scripts Gallery', items: [
			{ label: 'Unhide All Rows and Columns', icon: 'eye', color: '#107c41' },
			{ label: 'Make a Subtable from a Selection', icon: 'table', color: '#107c41' },
			{ label: 'Remove Hyperlinks', icon: 'link-45deg', color: '#107c41' },
			{ label: 'Count Empty Rows', icon: '123', color: '#107c41' },
			{ label: 'More Scripts', icon: 'three-dots', menu: ['Freeze Selection', 'Return All Chart Data', 'Remove Unused Columns', 'Create a New Table'] }
		] }
	] },

	{ name: 'Help', groups: [
		{ name: 'Help', items: [
			{ label: 'Help', icon: 'question-circle', color: '#0f6cbd' },
			{ label: 'Contact Support', icon: 'headset', color: '#0f6cbd' },
			{ label: 'Feedback', icon: 'person-raised-hand', color: '#0f6cbd', menu: ['Give Compliment', 'Report a Problem', 'Make a Suggestion'] },
			{ label: 'Show Training', icon: 'mortarboard', color: '#0f6cbd' },
			{ label: "What's New", icon: 'megaphone', color: '#0f6cbd' },
			{ label: 'Keyboard Shortcuts', icon: 'keyboard' }
		] }
	] },

	{ name: 'Draw', groups: [
		{ name: 'Input Mode', items: [
			{ label: 'Select', icon: 'cursor' },
			{ label: 'Draw with Touch', icon: 'hand-index', color: '#0f6cbd' }
		] },
		{ name: 'Drawing Tools', items: [
			{ label: 'Eraser', icon: 'eraser', color: '#c4314b', menu: ['Stroke Eraser', 'Point Eraser'] },
			{ label: 'Black Pen', icon: 'pen-fill', color: '#242424', menu: ['#Thickness', 'Thin', 'Medium', 'Thick', '#Colors', simStandardColors] },
			{ label: 'Red Pen', icon: 'pen-fill', color: '#e81123', menu: ['#Thickness', 'Thin', 'Medium', 'Thick', '#Colors', simStandardColors] },
			{ label: 'Highlighter', icon: 'highlighter', color: '#d4a800', menu: ['#Thickness', 'Thin', 'Medium', 'Thick', '#Colors', simStandardColors] },
			{ label: 'Add', icon: 'plus-circle', color: '#107c41', menu: ['Pen', 'Highlighter'] }
		] }
	] }
]

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

var SIM_COLS = 26
var SIM_ROWS = 100

var sim = {
	root: document.getElementById('sim'),
	values: {},
	cells: [],
	colHeads: [],
	rowHeads: [],
	col: 0,
	row: 0,
	endCol: 0, // opposite corner of the selection
	endRow: 0,
	cache: {},
	circular: '',
	clip: null,
	drag: '',
	point: null,
	mode: 'ready', // ready, enter, edit
	activeTab: 0,
	menus: [],
	menuOwner: null
}

// ---------------------------------------------------------------------------
// DOM helpers
// ---------------------------------------------------------------------------

function simEl(tag, className, parent, text) {
	var el = document.createElement(tag)
	if (className) el.className = className
	if (text !== undefined) el.textContent = text
	if (parent) parent.appendChild(el)
	return el
}

function simButton(className, parent, label) {
	var el = simEl('button', className, parent)
	el.type = 'button'
	if (label) {
		el.setAttribute('aria-label', label)
		el.setAttribute('data-tip', label)
	}
	return el
}

function simIcon(name, parent, color) {
	var el
	if (name.charAt(0) === '=') {
		el = simEl('span', name === '=fx' ? 'sim-glyph italic' : 'sim-glyph', parent, name.substring(1))
	} else {
		el = simEl('i', 'bi bi-' + name, parent)
	}
	el.setAttribute('aria-hidden', 'true')
	if (color) el.style.color = color
	return el
}

function simKeepFocus(event) {
	event.preventDefault()
}

// ---------------------------------------------------------------------------
// Menus
// ---------------------------------------------------------------------------

function simCloseMenus(level) {
	level = level || 0
	while (sim.menus.length > level) {
		var menu = sim.menus.pop()
		if (menu.owner) {
			menu.owner.classList.remove('open')
			menu.owner.setAttribute('aria-expanded', 'false')
		}
		menu.remove()
	}
	if (!level) sim.menuOwner = null
}

// With `context` set, entries that have no working action are disabled.
function simOpenMenu(entries, owner, level, context) {
	simCloseMenus(level)
	var menu = simEl('div', 'sim-menu' + (context ? ' context' : ''), sim.root)
	menu.context = !!context
	menu.setAttribute('role', 'menu')
	menu.owner = owner
	menu.level = level
	owner.classList.add('open')
	owner.setAttribute('aria-expanded', 'true')
	for (var i = 0; i < entries.length; i++) {
		simBuildMenuEntry(entries[i], menu)
	}
	if (!menu.querySelector('.sim-menu-icon > *')) menu.classList.add('plain')
	sim.menus.push(menu)
	if (!level) sim.menuOwner = owner
	simPlaceMenu(menu, owner, level)
	return menu
}

function simBuildMenuEntry(entry, menu) {
	if (typeof entry === 'string') {
		if (entry === '-') {
			simEl('div', 'sim-menu-sep', menu).setAttribute('role', 'separator')
			return
		}
		if (entry.charAt(0) === '#') {
			simEl('div', 'sim-menu-head', menu, entry.substring(1))
			return
		}
		entry = { label: entry }
	}
	if (entry.colors) {
		var palette = simEl('div', 'sim-palette', menu)
		for (var i = 0; i < entry.colors.length; i++) {
			var swatch = simButton('sim-swatch', palette)
			swatch.style.background = entry.colors[i]
			swatch.setAttribute('role', 'menuitem')
			swatch.setAttribute('aria-label', 'Color ' + entry.colors[i])
			swatch.addEventListener('click', simChooseMenuItem)
			swatch.addEventListener('mouseenter', simHoverMenuItem)
		}
		return
	}
	var item = simButton('sim-menu-item', menu)
	item.setAttribute('role', 'menuitem')
	var iconBox = simEl('span', 'sim-menu-icon', item)
	if (entry.icon) simIcon(entry.icon, iconBox, entry.color)
	simEl('span', 'sim-menu-label', item, entry.label)
	if (entry.keys) simEl('span', 'sim-menu-keys', item, entry.keys)
	item.action = entry.action
	if (menu.context && !simEntryEnabled(entry)) {
		item.disabled = true
		if (entry.menu) simIcon('chevron-right', item).classList.add('sim-menu-more')
		return
	}
	if (entry.menu) {
		item.entries = entry.menu
		item.setAttribute('aria-haspopup', 'menu')
		item.setAttribute('aria-expanded', 'false')
		simIcon('chevron-right', item).classList.add('sim-menu-more')
	}
	item.addEventListener('click', simChooseMenuItem)
	item.addEventListener('mouseenter', simHoverMenuItem)
}

function simEntryEnabled(entry) {
	if (typeof entry === 'string') return false
	if (entry.menu) return entry.menu.some(simEntryEnabled)
	if (!entry.action || !simActions[entry.action]) return false
	if (entry.action === 'paste' || entry.action === 'pasteValues') return !!sim.clip
	return true
}

function simOpenSubmenu(item) {
	var parent = item.closest('.sim-menu')
	return simOpenMenu(item.entries, item, parent.level + 1, parent.context)
}

function simPlaceMenu(menu, owner, level) {
	var anchor = owner.getBoundingClientRect()
	var width = menu.offsetWidth
	var height = menu.offsetHeight
	var maxX = window.innerWidth - width - 4
	var maxY = window.innerHeight - height - 4
	var x, y
	if (level) {
		var parentBox = owner.parentNode.getBoundingClientRect()
		x = parentBox.right - 2
		if (x > maxX) x = parentBox.left - width + 2
		y = anchor.top - 5
	} else {
		x = anchor.left
		y = anchor.bottom + 2
	}
	menu.style.left = Math.max(4, Math.min(x, maxX)) + 'px'
	menu.style.top = Math.max(4, Math.min(y, maxY)) + 'px'
}

function simHoverMenuItem(event) {
	var item = event.currentTarget
	var level = item.closest('.sim-menu').level + 1
	if (item.classList.contains('open')) return
	if (item.entries) {
		simOpenSubmenu(item)
	} else {
		simCloseMenus(level)
	}
}

function simChooseMenuItem(event) {
	var item = event.currentTarget
	if (item.entries) {
		var level = item.closest('.sim-menu').level + 1
		var sub = item.classList.contains('open') ? sim.menus[level] : simOpenSubmenu(item)
		if (event.detail === 0) simFocusMenuItem(sub, 0)
		return
	}
	simCloseMenus()
	simFocusGrid()
	simRunAction(item.action)
}

function simToggleMenu(event) {
	var owner = event.currentTarget
	if (!simCommit()) return
	if (sim.menuOwner === owner) {
		simCloseMenus()
		return
	}
	var menu = simOpenMenu(owner.entries, owner, 0)
	if (event.detail === 0) simFocusMenuItem(menu, 0)
}

function simAttachMenu(button, entries) {
	button.entries = entries
	button.setAttribute('aria-haspopup', 'menu')
	button.setAttribute('aria-expanded', 'false')
	button.addEventListener('click', simToggleMenu)
}

function simMenuItems(menu) {
	return Array.prototype.slice.call(menu.querySelectorAll('[role=menuitem]:not(:disabled)'))
}

function simFocusMenuItem(menu, index) {
	var items = simMenuItems(menu)
	if (!items.length) return
	items[(index + items.length) % items.length].focus()
}

function simMenuKey(event) {
	var menu = event.target.closest ? event.target.closest('.sim-menu') : null
	var key = event.key
	if (key === 'Escape') {
		event.preventDefault()
		if (menu && menu.level) {
			var owner = menu.owner
			simCloseMenus(menu.level)
			owner.focus()
		} else {
			simCloseMenus()
			simFocusGrid()
		}
		return
	}
	if (!menu) {
		if (key === 'ArrowDown' && sim.menus.length) {
			event.preventDefault()
			event.stopPropagation()
			simFocusMenuItem(sim.menus[0], 0)
		}
		return
	}
	var items = simMenuItems(menu)
	var index = items.indexOf(event.target)
	if (key === 'ArrowDown') {
		event.preventDefault()
		simFocusMenuItem(menu, index + 1)
	} else if (key === 'ArrowUp') {
		event.preventDefault()
		simFocusMenuItem(menu, index - 1)
	} else if (key === 'ArrowRight' && event.target.entries) {
		event.preventDefault()
		simFocusMenuItem(simOpenSubmenu(event.target), 0)
	} else if (key === 'ArrowLeft' && menu.level) {
		event.preventDefault()
		var parentItem = menu.owner
		simCloseMenus(menu.level)
		parentItem.focus()
	} else if (key === 'Tab') {
		simCloseMenus()
		simFocusGrid()
	}
}

function simDocumentDown(event) {
	if (!sim.menus.length) return
	var target = event.target
	if (target.closest && target.closest('.sim-menu')) return
	if (sim.menuOwner && sim.menuOwner.contains(target)) return
	simCloseMenus()
}

function simDocumentKey(event) {
	if (sim.menus.length) simMenuKey(event)
}

// ---------------------------------------------------------------------------
// Title bar, tabs, and ribbon
// ---------------------------------------------------------------------------

function simBuildHeader() {
	var header = simEl('div', 'sim-header', sim.root)

	var title = simEl('div', 'sim-titlebar', header)
	simIcon('grid-3x3-gap-fill', simEl('span', 'sim-waffle', title))
	simEl('span', 'sim-logo', title, 'X').setAttribute('aria-hidden', 'true')
	simEl('span', 'sim-filename', title, 'Book 1')
	simIcon('cloud-check', title, '#107c41')
	var search = simEl('div', 'sim-search', title)
	simIcon('search', search)
	simEl('span', '', search, 'Search for tools, help, and more (Alt + Q)')
	simIcon('gear', title).classList.add('sim-gear')
	simIcon('person-fill', simEl('span', 'sim-avatar', title))

	var bar = simEl('div', 'sim-tabbar', header)
	var tabs = simEl('div', 'sim-tabs', bar)
	tabs.setAttribute('role', 'tablist')
	var file = simButton('sim-tab', tabs)
	file.textContent = 'File'
	simAttachMenu(file, simFileMenu)
	sim.tabButtons = []
	for (var i = 0; i < simRibbon.length; i++) {
		var tab = simButton('sim-tab', tabs)
		tab.textContent = simRibbon[i].name
		tab.setAttribute('data-label', simRibbon[i].name)
		tab.setAttribute('role', 'tab')
		tab.tabIndexNo = i
		tab.addEventListener('click', simClickTab)
		sim.tabButtons.push(tab)
	}

	var actions = simEl('div', 'sim-actions', bar)
	simTopButton(actions, 'chat-left', 'Comments')
	simTopButton(actions, 'activity', 'Catch up')
	simTopButton(actions, 'pencil', 'Editing', ['Editing', 'Viewing'])
	simTopButton(actions, 'box-arrow-up-right', 'Share', simShareMenu).classList.add('sim-share')

	var frame = simEl('div', 'sim-ribbon-frame', header)
	sim.ribbon = simEl('div', 'sim-ribbon', frame)
	sim.ribbon.setAttribute('role', 'tabpanel')
	sim.ribbon.addEventListener('scroll', simRibbonScroll)
	simIcon('chevron-down', frame).classList.add('sim-ribbon-corner')
	sim.scrollLeftBtn = simScrollButton(frame, 'left')
	sim.scrollRightBtn = simScrollButton(frame, 'right')

	header.addEventListener('mousedown', simKeepFocus)
}

function simTopButton(parent, icon, label, entries) {
	var button = simButton('sim-topbtn', parent, label)
	simIcon(icon, button)
	simEl('span', '', button, label)
	if (entries) {
		simIcon('chevron-down', button).classList.add('sim-caret')
		simAttachMenu(button, entries)
	} else {
		button.addEventListener('click', simPlainCommand)
	}
	return button
}

function simScrollButton(frame, side) {
	var button = simButton('sim-ribbon-scroll ' + side, frame)
	button.setAttribute('aria-label', 'Scroll ribbon ' + side)
	button.direction = side === 'left' ? -1 : 1
	simIcon('chevron-' + side, button)
	button.addEventListener('click', simScrollRibbon)
	return button
}

function simScrollRibbon(event) {
	sim.ribbon.scrollBy({ left: event.currentTarget.direction * sim.ribbon.clientWidth * 0.6, behavior: 'smooth' })
}

function simUpdateScrollButtons() {
	var r = sim.ribbon
	sim.scrollLeftBtn.hidden = r.scrollLeft <= 1
	sim.scrollRightBtn.hidden = r.scrollLeft + r.clientWidth >= r.scrollWidth - 1
}

function simRibbonScroll() {
	simCloseMenus()
	simUpdateScrollButtons()
}

function simClickTab(event) {
	if (!simCommit()) return
	simCloseMenus()
	simShowTab(event.currentTarget.tabIndexNo)
}

function simPlainCommand(event) {
	if (!simCommit()) return
	simCloseMenus()
	simFocusGrid()
	simRunAction(event.currentTarget.action)
}

function simShowTab(index) {
	sim.activeTab = index
	for (var i = 0; i < sim.tabButtons.length; i++) {
		sim.tabButtons[i].classList.toggle('active', i === index)
		sim.tabButtons[i].setAttribute('aria-selected', i === index ? 'true' : 'false')
	}
	sim.ribbon.textContent = ''
	sim.ribbon.scrollLeft = 0
	var groups = simRibbon[index].groups
	for (var g = 0; g < groups.length; g++) {
		var group = simEl('div', 'sim-group', sim.ribbon)
		group.setAttribute('role', 'group')
		group.setAttribute('aria-label', groups[g].name)
		var body = simEl('div', 'sim-group-body', group)
		var items = groups[g].items
		for (var k = 0; k < items.length; k++) {
			simBuildItem(items[k], body)
		}
		simEl('div', 'sim-group-name', group, groups[g].name)
	}
	simUpdateScrollButtons()
}

function simBuildItem(item, parent) {
	var i, j
	if (item.stack) {
		var stack = simEl('div', 'sim-stack', parent)
		for (i = 0; i < item.stack.length; i++) simBuildSmall(item.stack[i], stack)
	} else if (item.rows) {
		var rows = simEl('div', 'sim-stack', parent)
		for (i = 0; i < item.rows.length; i++) {
			var row = simEl('div', 'sim-row', rows)
			for (j = 0; j < item.rows[i].length; j++) simBuildSmall(item.rows[i][j], row)
		}
	} else {
		simBuildLarge(item, parent)
	}
}

function simBuildLarge(cmd, parent) {
	var button = simButton('sim-cmd sim-large' + (cmd.wide ? ' wide' : ''), parent)
	var iconBox = simEl('span', 'sim-large-icon' + (cmd.boxed ? ' boxed' : ''), button)
	if (cmd.boxed && cmd.color) iconBox.style.borderColor = cmd.color
	simIcon(cmd.icon, iconBox, cmd.color)
	var label = simEl('span', 'sim-large-label', button, cmd.label)
	if (cmd.menu) {
		simIcon('chevron-down', label).classList.add('sim-caret')
		simAttachMenu(button, cmd.menu)
	} else {
		button.action = cmd.action
		button.addEventListener('click', simPlainCommand)
	}
}

function simBuildSmall(cmd, parent) {
	if (cmd.heading) {
		simEl('span', 'sim-small-head', parent, cmd.label)
		return
	}
	var button = simButton('sim-cmd sim-small', parent, cmd.iconOnly ? cmd.label : '')
	if (cmd.box) {
		button.classList.add('sim-box')
		button.style.width = cmd.box + 'px'
	}
	if (cmd.check !== undefined) {
		simIcon(cmd.check ? 'check-square-fill' : 'square', button, cmd.check ? '#107c41' : '')
		button.setAttribute('role', 'checkbox')
		button.setAttribute('aria-checked', cmd.check ? 'true' : 'false')
	} else if (cmd.icon) {
		simIcon(cmd.icon, button, cmd.color)
	}
	if (!cmd.iconOnly) simEl('span', 'sim-small-label', button, cmd.label)
	if (cmd.menu) {
		simIcon('chevron-down', button).classList.add('sim-caret')
		simAttachMenu(button, cmd.menu)
	} else {
		button.action = cmd.action
		button.addEventListener('click', simPlainCommand)
	}
}

// ---------------------------------------------------------------------------
// Formula bar and grid
// ---------------------------------------------------------------------------

function simBuildFormulaBar() {
	var bar = simEl('div', 'sim-formulabar', sim.root)
	var nameBox = simEl('div', 'sim-namebox', bar)
	nameBox.setAttribute('aria-label', 'Name Box')
	sim.nameBox = simEl('span', '', nameBox)
	simIcon('chevron-down', nameBox)

	var tools = simEl('div', 'sim-fx-tools', bar)
	tools.addEventListener('mousedown', simKeepFocus)
	sim.cancelBtn = simButton('sim-fx-btn', tools, 'Cancel')
	simIcon('x-lg', sim.cancelBtn)
	sim.cancelBtn.addEventListener('click', simClickCancel)
	sim.enterBtn = simButton('sim-fx-btn', tools, 'Enter')
	simIcon('check-lg', sim.enterBtn)
	sim.enterBtn.addEventListener('click', simClickEnter)
	simEl('span', 'sim-glyph sim-fx', tools, 'fx')

	sim.formula = simEl('input', 'sim-formula', bar)
	sim.formula.type = 'text'
	sim.formula.autocomplete = 'off'
	sim.formula.spellcheck = false
	sim.formula.setAttribute('aria-label', 'Formula Bar')
	sim.formula.addEventListener('focus', simFormulaFocus)
	sim.formula.addEventListener('click', simFormulaFocus)
	sim.formula.addEventListener('input', simFormulaInput)
	sim.formula.addEventListener('keydown', simFormulaKey)
}

function simBuildGrid() {
	sim.scroller = simEl('div', 'sim-scroller', sim.root)
	var sheet = simEl('div', 'sim-sheet', sim.scroller)
	var table = simEl('table', 'sim-grid', sheet)
	table.setAttribute('role', 'grid')
	table.setAttribute('aria-label', 'Sheet1')

	var colgroup = simEl('colgroup', '', table)
	simEl('col', 'sim-rowhead-col', colgroup)
	for (var c = 0; c < SIM_COLS; c++) simEl('col', 'sim-col', colgroup)

	var headRow = simEl('tr', '', simEl('thead', '', table))
	simEl('th', 'sim-corner', headRow)
	for (c = 0; c < SIM_COLS; c++) {
		var th = simEl('th', 'sim-colhead', headRow, simColName(c))
		th.scope = 'col'
		sim.colHeads.push(th)
	}

	sim.body = simEl('tbody', '', table)
	for (var r = 0; r < SIM_ROWS; r++) simAddGridRow(r)
	sheet.addEventListener('mousedown', simGridDown)
	sheet.addEventListener('mouseover', simGridOver)
	sheet.addEventListener('dblclick', simGridDblClick)
	sheet.addEventListener('contextmenu', simGridContext)
	document.addEventListener('mouseup', simGridUp)

	sim.refLayer = simEl('div', 'sim-refs', sheet)
	sim.rangeBox = simEl('div', 'sim-range', sheet)
	sim.clipBox = simEl('div', 'sim-clip', sheet)
	sim.clipBox.hidden = true
	sim.outline = simEl('div', 'sim-outline', sheet)
	sim.editor = simEl('input', 'sim-editor', sim.outline)
	sim.editor.type = 'text'
	sim.editor.autocomplete = 'off'
	sim.editor.spellcheck = false
	sim.editor.setAttribute('aria-label', 'Cell editor')
	sim.editor.addEventListener('keydown', simEditorKey)
	sim.editor.addEventListener('input', simEditorInput)
	sim.editor.addEventListener('compositionstart', simEditorCompose)

	var footer = simEl('div', 'sim-footer', sim.root)
	var sheetTabs = simEl('div', 'sim-sheettabs', footer)
	simIcon('list-ul', sheetTabs)
	simIcon('chevron-left', sheetTabs).classList.add('sim-dim')
	simIcon('chevron-right', sheetTabs).classList.add('sim-dim')
	simEl('span', 'sim-sheettab', sheetTabs, 'Sheet1')
	simIcon('plus-circle', sheetTabs)
	var status = simEl('div', 'sim-status', footer)
	sim.status = simEl('span', '', status, 'Ready')
	sim.status.setAttribute('role', 'status')
	sim.notice = simEl('div', 'sim-notice', sim.root)
	sim.notice.setAttribute('role', 'alert')
	sim.notice.hidden = true
	simEl('span', 'sim-zoom', status, '\u2212\u2003 100% \u2003+')
}

function simAddGridRow(r) {
	var tr = simEl('tr', '', sim.body)
	var rh = simEl('th', 'sim-rowhead', tr, String(r + 1))
	rh.scope = 'row'
	rh.simRow = r
	sim.rowHeads.push(rh)
	var rowCells = []
	for (var c = 0; c < SIM_COLS; c++) {
		var td = simEl('td', '', tr)
		td.simCol = c
		td.simRow = r
		rowCells.push(td)
	}
	sim.cells.push(rowCells)
}

function simColName(c) {
	var name = ''
	c++
	while (c > 0) {
		var m = (c - 1) % 26
		name = String.fromCharCode(65 + m) + name
		c = Math.floor((c - 1) / 26)
	}
	return name
}

function simColIndex(name) {
	var n = 0
	name = name.toUpperCase()
	for (var i = 0; i < name.length; i++) n = n * 26 + name.charCodeAt(i) - 64
	return n - 1
}

function simAddress(c, r) {
	return simColName(c) + (r + 1)
}

function simIsNumber(text) {
	var t = text.trim()
	if (!/\d/.test(t)) return false
	return /^(?:[+-]?\$?|\$[+-])(?:\d{1,3}(?:,\d{3})+|\d*)(?:\.\d*)?%?$/.test(t)
}

function simToNumber(text) {
	var t = text.trim().replace(/[$,]/g, '')
	var percent = t.charAt(t.length - 1) === '%'
	var n = parseFloat(t)
	return percent ? n / 100 : n
}

function simFormatNumber(n) {
	if (n === 0) return '0'
	var abs = Math.abs(n)
	if (abs >= 1e11 || abs < 1e-9) return n.toExponential(5).replace(/\.?0+e/, 'e').replace('e', 'E').replace(/E([+-])(\d)$/, 'E$10$2')
	var digits = Math.max(1, Math.floor(Math.log10(abs)) + 1)
	var places = Math.max(0, Math.min(9, 10 - digits))
	return String(parseFloat(n.toFixed(places)))
}

// ---------------------------------------------------------------------------
// Formulas
// ---------------------------------------------------------------------------

function simIsFormula(text) {
	return text.length > 1 && text.charAt(0) === '='
}

function simTokenize(src) {
	var tokens = []
	var i = 0
	var m
	while (i < src.length) {
		var rest = src.substring(i)
		var ch = rest.charAt(0)
		if (/\s/.test(ch)) {
			i++
			continue
		}
		if ((m = /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i.exec(rest))) {
			tokens.push({ type: 'num', value: parseFloat(m[0]), text: m[0] })
		} else if ((m = /^#REF!/i.exec(rest))) {
			tokens.push({ type: 'err', value: '#REF!', text: '#REF!' })
		} else if ((m = /^(\$?)([a-z]{1,3})(\$?)(\d+)(?![a-z0-9_.(])/i.exec(rest)) && simColIndex(m[2]) < 16384 && +m[4] >= 1 && +m[4] <= 1048576) {
			tokens.push({ type: 'ref', col: simColIndex(m[2]), row: +m[4] - 1, absCol: !!m[1], absRow: !!m[3], text: m[0].toUpperCase() })
		} else if ((m = /^[a-z_][a-z0-9_.]*/i.exec(rest))) {
			tokens.push({ type: 'name', value: m[0].toUpperCase(), text: m[0].toUpperCase() })
		} else if ('+-*/^%(),:'.indexOf(ch) >= 0) {
			m = [ch]
			tokens.push({ type: ch, text: ch })
		} else {
			return null
		}
		i += m[0].length
	}
	return tokens
}

function simCloseParens(src) {
	var depth = 0
	for (var i = 0; i < src.length; i++) {
		if (src.charAt(i) === '(') depth++
		else if (src.charAt(i) === ')') depth--
		if (depth < 0) return src
	}
	while (depth-- > 0) src += ')'
	return src
}

// Returns the parsed tree, or null when the formula is not valid.
function simParse(text) {
	var tokens = simTokenize(simCloseParens(text.substring(1)))
	if (!tokens || !tokens.length) return null
	var p = { tokens: tokens, pos: 0 }
	try {
		var tree = simParseAdd(p)
		if (p.pos < tokens.length) return null
		return { tree: tree, tokens: tokens }
	} catch (e) {
		return null
	}
}

function simPeek(p) {
	return p.pos < p.tokens.length ? p.tokens[p.pos].type : ''
}

function simExpect(p, type) {
	if (simPeek(p) !== type) throw new Error('Expected ' + type)
	return p.tokens[p.pos++]
}

function simParseAdd(p) {
	var left = simParseMul(p)
	while (simPeek(p) === '+' || simPeek(p) === '-') {
		var op = p.tokens[p.pos++].type
		left = { op: op, left: left, right: simParseMul(p) }
	}
	return left
}

function simParseMul(p) {
	var left = simParsePow(p)
	while (simPeek(p) === '*' || simPeek(p) === '/') {
		var op = p.tokens[p.pos++].type
		left = { op: op, left: left, right: simParsePow(p) }
	}
	return left
}

function simParsePow(p) {
	var left = simParseUnary(p)
	while (simPeek(p) === '^') {
		p.pos++
		left = { op: '^', left: left, right: simParseUnary(p) }
	}
	return left
}

function simParseUnary(p) {
	var type = simPeek(p)
	if (type === '-' || type === '+') {
		p.pos++
		return { op: type === '-' ? 'neg' : 'pos', left: simParseUnary(p) }
	}
	var node = simParseAtom(p)
	while (simPeek(p) === '%') {
		p.pos++
		node = { op: '%', left: node }
	}
	return node
}

function simParseAtom(p) {
	var type = simPeek(p)
	var token = p.tokens[p.pos++]
	if (type === 'num') return { op: 'num', value: token.value }
	if (type === 'err') return { op: 'err', value: token.value }
	if (type === '(') {
		var inner = simParseAdd(p)
		simExpect(p, ')')
		return inner
	}
	if (type === 'ref') {
		if (simPeek(p) === ':') {
			p.pos++
			return { op: 'range', range: simMakeRange(token.col, token.row, simExpect(p, 'ref')) }
		}
		return { op: 'ref', col: token.col, row: token.row }
	}
	if (type === 'name') {
		if (simPeek(p) !== '(') return { op: 'err', value: '#NAME?' }
		p.pos++
		var args = []
		if (simPeek(p) !== ')') {
			args.push(simParseAdd(p))
			while (simPeek(p) === ',') {
				p.pos++
				args.push(simParseAdd(p))
			}
		} else if (token.value === 'SUM') {
			throw new Error('SUM needs an argument')
		}
		simExpect(p, ')')
		return { op: 'call', name: token.value, args: args }
	}
	throw new Error('Unexpected token')
}

function simMakeRange(c, r, end) {
	return simRange(c, r, end.col, end.row)
}

function simRange(c1, r1, c2, r2) {
	return { c1: Math.min(c1, c2), r1: Math.min(r1, r2), c2: Math.max(c1, c2), r2: Math.max(r1, r2) }
}

function simRefText(col, row, absCol, absRow) {
	return (absCol ? '$' : '') + simColName(col) + (absRow ? '$' : '') + (row + 1)
}

function simJoinTokens(tokens) {
	var out = '='
	for (var i = 0; i < tokens.length; i++) out += tokens[i].text
	return out
}

// Moves relative references by dc columns and dr rows, as Excel does on paste.
function simShiftFormula(text, dc, dr) {
	if (!simIsFormula(text) || (!dc && !dr)) return text
	var parsed = simParse(text)
	if (!parsed) return text
	var tokens = parsed.tokens
	var out = []
	for (var i = 0; i < tokens.length; i++) {
		var t = tokens[i]
		if (t.type !== 'ref') {
			out.push(t.text)
			continue
		}
		var shifted = simShiftRef(t, dc, dr)
		if (tokens[i + 1] && tokens[i + 1].type === ':') {
			var end = simShiftRef(tokens[i + 2], dc, dr)
			out.push(shifted && end ? shifted + ':' + end : '#REF!')
			i += 2
		} else {
			out.push(shifted || '#REF!')
		}
	}
	return '=' + out.join('')
}

// Updates references after `count` rows are inserted at row `at`.
// Absolute references move too, and ranges spanning that row grow.
function simInsertRowsInFormula(text, at, count) {
	if (!simIsFormula(text)) return text
	var parsed = simParse(text)
	if (!parsed) return text
	var tokens = parsed.tokens
	for (var i = 0; i < tokens.length; i++) {
		var t = tokens[i]
		if (t.type === 'ref' && t.row >= at) t.text = simRefText(t.col, t.row + count, t.absCol, t.absRow)
	}
	return simJoinTokens(tokens)
}

function simShiftRef(t, dc, dr) {
	var c = t.absCol ? t.col : t.col + dc
	var r = t.absRow ? t.row : t.row + dr
	if (c < 0 || r < 0 || c >= 16384 || r >= 1048576) return ''
	return simRefText(c, r, t.absCol, t.absRow)
}

function simError(code) {
	return { error: code }
}

function simIsError(v) {
	return v !== null && typeof v === 'object' && !!v.error
}

// Computed value of a cell: a number, a string, null when empty, or an error.
function simCellValue(c, r) {
	if (c >= SIM_COLS || r >= SIM_ROWS) return null
	var address = simAddress(c, r)
	var raw = sim.values[address]
	if (raw === undefined) return null
	if (!simIsFormula(raw)) return simIsNumber(raw) ? simToNumber(raw) : raw
	if (address in sim.cache) return sim.cache[address]
	if (sim.visiting[address]) {
		sim.circular = address
		return 0
	}
	sim.visiting[address] = true
	var parsed = simParse(raw)
	var result = parsed ? simEval(parsed.tree) : simError('#NAME?')
	if (result === null) result = 0
	if (typeof result === 'number' && !isFinite(result)) result = simError('#NUM!')
	delete sim.visiting[address]
	sim.cache[address] = result
	return result
}

function simNumeric(v) {
	if (simIsError(v) || typeof v === 'number') return v
	if (v === null) return 0
	return simError('#VALUE!')
}

function simEval(node) {
	var a, b
	switch (node.op) {
		case 'num': return node.value
		case 'err': return simError(node.value)
		case 'ref': return simCellValue(node.col, node.row)
		case 'range': return simError('#VALUE!')
		case 'call': return node.name === 'SUM' ? simSum(node.args) : simError('#NAME?')
	}
	a = simNumeric(simEval(node.left))
	if (simIsError(a)) return a
	if (node.op === 'neg') return -a
	if (node.op === 'pos') return a
	if (node.op === '%') return a / 100
	b = simNumeric(simEval(node.right))
	if (simIsError(b)) return b
	switch (node.op) {
		case '+': return a + b
		case '-': return a - b
		case '*': return a * b
		case '/': return b === 0 ? simError('#DIV/0!') : a / b
		case '^': return Math.pow(a, b)
	}
	return simError('#VALUE!')
}

// Like Excel, SUM skips text and empty cells inside references.
function simSum(args) {
	var total = 0
	for (var i = 0; i < args.length; i++) {
		var arg = args[i]
		var range = null
		if (arg.op === 'range') range = arg.range
		else if (arg.op === 'ref') range = simRange(arg.col, arg.row, arg.col, arg.row)
		if (range) {
			for (var r = range.r1; r <= Math.min(range.r2, SIM_ROWS - 1); r++) {
				for (var c = range.c1; c <= Math.min(range.c2, SIM_COLS - 1); c++) {
					var v = simCellValue(c, r)
					if (simIsError(v)) return v
					if (typeof v === 'number') total += v
				}
			}
		} else {
			var n = simNumeric(simEval(arg))
			if (simIsError(n)) return n
			total += n
		}
	}
	return total
}

function simDisplay(v) {
	if (v === null) return ''
	if (simIsError(v)) return v.error
	return typeof v === 'number' ? simFormatNumber(v) : v
}

function simRecalc() {
	sim.cache = {}
	sim.visiting = {}
	sim.circular = ''
	for (var address in sim.values) {
		var raw = sim.values[address]
		if (!simIsFormula(raw)) continue
		var pos = simParseAddress(address)
		var v = simCellValue(pos.col, pos.row)
		simRender(pos.col, pos.row, simDisplay(v), typeof v === 'number' ? 'num' : simIsError(v) ? 'err' : '')
	}
	simUpdateStatus()
	simCheckSteps()
}

function simParseAddress(address) {
	var m = /^([A-Z]+)(\d+)$/.exec(address)
	return { col: simColIndex(m[1]), row: +m[2] - 1 }
}

// ---------------------------------------------------------------------------
// Cells and selection
// ---------------------------------------------------------------------------

function simValue(c, r) {
	return sim.values[simAddress(c, r)] || ''
}

function simRender(c, r, text, kind) {
	var cell = sim.cells[r][c]
	cell.textContent = text
	cell.classList.toggle('num', kind === 'num')
	cell.classList.toggle('err', kind === 'err')
}

// Stores a value without recalculating. Call simRecalc() afterward.
function simStore(c, r, text) {
	var address = simAddress(c, r)
	if (text === '') delete sim.values[address]
	else sim.values[address] = text
	if (!simIsFormula(text)) simRender(c, r, text, simIsNumber(text) ? 'num' : '')
}

function simSetValue(c, r, text) {
	simStore(c, r, text)
	simRecalc()
}

function simUpdateStatus() {
	var text = sim.mode === 'enter' ? 'Enter' : sim.mode === 'edit' ? 'Edit' : 'Ready'
	if (sim.point) text = 'Point'
	else if (sim.mode === 'ready' && sim.clip) text = 'Select destination and press Enter or choose Paste'
	if (sim.circular) text += '\u2003Circular References: ' + sim.circular
	sim.status.textContent = text
}

function simSetMode(mode) {
	sim.mode = mode
	var editing = mode !== 'ready'
	sim.outline.classList.toggle('editing', editing)
	sim.cancelBtn.disabled = !editing
	sim.enterBtn.disabled = !editing
	simUpdateStatus()
}

function simShowNotice(text) {
	sim.notice.textContent = text
	sim.notice.hidden = !text
}

function simFocusGrid() {
	sim.editor.focus({ preventScroll: true })
}

function simPlaceBox(box, range) {
	var a = sim.cells[range.r1][range.c1]
	var b = sim.cells[range.r2][range.c2]
	box.style.left = (a.offsetLeft - 1) + 'px'
	box.style.top = (a.offsetTop - 1) + 'px'
	box.style.width = (b.offsetLeft + b.offsetWidth - a.offsetLeft + 1) + 'px'
	box.style.height = (b.offsetTop + b.offsetHeight - a.offsetTop + 1) + 'px'
}

function simSelection() {
	return simRange(sim.col, sim.row, sim.endCol, sim.endRow)
}

function simInRange(range, c, r) {
	return c >= range.c1 && c <= range.c2 && r >= range.r1 && r <= range.r2
}

function simPlaceOutline() {
	var range = simSelection()
	var multi = range.c1 !== range.c2 || range.r1 !== range.r2
	simPlaceBox(sim.outline, simRange(sim.col, sim.row, sim.col, sim.row))
	sim.outline.classList.toggle('multi', multi)
	sim.rangeBox.hidden = !multi
	if (multi) simPlaceBox(sim.rangeBox, range)
	if (sim.clip) simPlaceBox(sim.clipBox, sim.clip.range)
	sim.editor.style.width = ''
}

function simGrowEditor() {
	var cell = sim.cells[sim.row][sim.col]
	var base = cell.offsetWidth - 3
	sim.measure.textContent = sim.editor.value
	var needed = sim.measure.offsetWidth + 14
	sim.editor.style.width = Math.max(base, needed) + 'px'
}

function simClampCol(c) {
	return Math.max(0, Math.min(SIM_COLS - 1, c))
}

function simClampRow(r) {
	return Math.max(0, Math.min(SIM_ROWS - 1, r))
}

function simMarkSelection(on) {
	var range = simSelection()
	var c, r
	for (c = range.c1; c <= range.c2; c++) sim.colHeads[c].classList.toggle('sel', on)
	for (r = range.r1; r <= range.r2; r++) {
		sim.rowHeads[r].classList.toggle('sel', on)
		for (c = range.c1; c <= range.c2; c++) {
			var cell = sim.cells[r][c]
			cell.classList.toggle('inrange', on && (c !== sim.col || r !== sim.row))
			if (on) cell.setAttribute('aria-selected', 'true')
			else cell.removeAttribute('aria-selected')
		}
	}
}

function simSelect(c, r) {
	simMarkSelection(false)
	sim.col = sim.endCol = simClampCol(c)
	sim.row = sim.endRow = simClampRow(r)
	simMarkSelection(true)
	sim.nameBox.textContent = simAddress(sim.col, sim.row)
	sim.formula.value = simValue(sim.col, sim.row)
	sim.editor.value = ''
	simPlaceOutline()
	simScrollIntoView(sim.col, sim.row)
}

function simExtend(c, r, scroll) {
	simMarkSelection(false)
	sim.endCol = simClampCol(c)
	sim.endRow = simClampRow(r)
	simMarkSelection(true)
	simPlaceOutline()
	if (scroll) simScrollIntoView(sim.endCol, sim.endRow)
}

function simSelectRows(from, to) {
	simMarkSelection(false)
	sim.col = 0
	sim.row = simClampRow(from)
	sim.endCol = SIM_COLS - 1
	sim.endRow = simClampRow(to)
	simMarkSelection(true)
	sim.nameBox.textContent = simAddress(sim.col, sim.row)
	sim.formula.value = simValue(sim.col, sim.row)
	sim.editor.value = ''
	simPlaceOutline()
}

function simRowsSelected() {
	return sim.col === 0 && sim.endCol === SIM_COLS - 1
}

function simScrollIntoView(c, r) {
	var cell = sim.cells[r][c]
	var s = sim.scroller
	var headW = sim.rowHeads[0].offsetWidth
	var headH = sim.colHeads[0].offsetHeight
	var left = cell.offsetLeft
	var top = cell.offsetTop
	var right = left + cell.offsetWidth
	var bottom = top + cell.offsetHeight
	if (left - headW < s.scrollLeft) s.scrollLeft = left - headW
	else if (right > s.scrollLeft + s.clientWidth) s.scrollLeft = right - s.clientWidth + 2
	if (top - headH < s.scrollTop) s.scrollTop = top - headH
	else if (bottom > s.scrollTop + s.clientHeight) s.scrollTop = bottom - s.clientHeight + 2
}

function simMove(dc, dr) {
	simSelect(sim.col + dc, sim.row + dr)
}

// ---------------------------------------------------------------------------
// Clipboard
// ---------------------------------------------------------------------------

var simActions = {
	copy: simCopy,
	paste: simPaste,
	pasteValues: simPasteValues,
	insertRowsAbove: simInsertRowsAbove,
	clearContents: simClearSelection
}

function simRowMenu() {
	var range = simSelection()
	var count = range.r2 - range.r1 + 1
	var amount = count + (count === 1 ? ' Row ' : ' Rows ')
	var rows = count === 1 ? 'Row ' + (range.r1 + 1) : 'Rows ' + (range.r1 + 1) + '-' + (range.r2 + 1)
	return [
		{ label: 'Cut', icon: 'scissors', color: '#0f6cbd', keys: 'Ctrl+X' },
		{ label: 'Copy', icon: 'copy', keys: 'Ctrl+C', action: 'copy' },
		{ label: 'Paste', icon: 'clipboard-fill', color: '#e8a317', keys: 'Ctrl+V', action: 'paste' },
		{ label: 'Paste Special', menu: ['Values Only', 'Formulas Only', 'Formatting Only', 'Link to Source', 'Transpose Rows and Columns'] },
		'-',
		{ label: 'Insert ' + amount + 'Above', icon: 'plus-square', color: '#107c41', action: 'insertRowsAbove' },
		{ label: 'Insert ' + amount + 'Below', icon: 'plus-square', color: '#107c41' },
		{ label: 'Delete ' + rows, icon: 'x-square', color: '#c4314b' },
		{ label: 'Clear Contents', icon: 'eraser', color: '#c239b3', action: 'clearContents' },
		'-',
		'Hide ' + rows,
		{ label: 'Row Height', icon: 'arrows-expand-vertical', color: '#0f6cbd', menu: ['AutoFit Row Height', 'Row Height...'] },
		'-',
		{ label: 'Format Cells', icon: 'paint-bucket', color: '#0f6cbd', keys: 'Ctrl+1' },
		'-',
		{ label: 'Get Data from Table/Range', icon: 'table', color: '#0f6cbd' },
		'-',
		{ label: 'Show Changes', icon: 'clock-history', color: '#8764b8' }
	]
}

function simInsertRowsAbove() {
	var range = simSelection()
	var at = range.r1
	var count = range.r2 - range.r1 + 1
	if (!simAllowInsert(at, count)) return
	var old = sim.values
	var address, pos
	simClearClip()
	for (address in old) {
		pos = simParseAddress(address)
		simRender(pos.col, pos.row, '', '')
	}
	// Grow the grid so that nothing is pushed off the bottom.
	for (var i = 0; i < count; i++) simAddGridRow(SIM_ROWS++)
	sim.values = {}
	for (address in old) {
		pos = simParseAddress(address)
		simStore(pos.col, pos.row >= at ? pos.row + count : pos.row, simInsertRowsInFormula(old[address], at, count))
	}
	simRecalc()
	simSelectRows(at, at + count - 1)
}

var simContextMenu = [
	{ label: 'Copy', icon: 'copy', keys: 'Ctrl+C', action: 'copy' },
	{ label: 'Paste', icon: 'clipboard', keys: 'Ctrl+V', action: 'paste' }
]

function simRunAction(action) {
	if (action && simActions[action]) simActions[action]()
}

function simCopy() {
	var range = simSelection()
	var raw = []
	var shown = []
	for (var r = range.r1; r <= range.r2; r++) {
		var rawRow = []
		var shownRow = []
		for (var c = range.c1; c <= range.c2; c++) {
			var text = simValue(c, r)
			rawRow.push(text)
			var v = simCellValue(c, r)
			shownRow.push(simIsFormula(text) && typeof v === 'number' ? String(parseFloat(v.toPrecision(15))) : text)
		}
		raw.push(rawRow)
		shown.push(shownRow)
	}
	sim.clip = { range: range, raw: raw, shown: shown }
	sim.clipBox.hidden = false
	simPlaceBox(sim.clipBox, range)
	simUpdateStatus()
}

function simClearClip() {
	sim.clip = null
	sim.clipBox.hidden = true
	simUpdateStatus()
}

function simPaste() {
	simPasteCells(false)
}

function simPasteValues() {
	simPasteCells(true)
}

function simPasteCells(valuesOnly) {
	var clip = sim.clip
	if (!clip) return
	var src = clip.range
	var h = src.r2 - src.r1 + 1
	var w = src.c2 - src.c1 + 1
	var dest = simSelection()
	var destH = dest.r2 - dest.r1 + 1
	var destW = dest.c2 - dest.c1 + 1
	// Fill the whole selection when it is an exact multiple of the copied block.
	var fillH = destH % h === 0 && destW % w === 0 ? destH : h
	var fillW = destH % h === 0 && destW % w === 0 ? destW : w
	fillH = Math.min(fillH, SIM_ROWS - dest.r1)
	fillW = Math.min(fillW, SIM_COLS - dest.c1)
	for (var i = 0; i < fillH; i++) {
		for (var j = 0; j < fillW; j++) {
			var si = i % h
			var sj = j % w
			var c = dest.c1 + j
			var r = dest.r1 + i
			var text = valuesOnly ? clip.shown[si][sj] : simShiftFormula(clip.raw[si][sj], c - (src.c1 + sj), r - (src.r1 + si))
			simStore(c, r, text)
		}
	}
	simRecalc()
	simSelect(dest.c1, dest.r1)
	simExtend(dest.c1 + fillW - 1, dest.r1 + fillH - 1, false)
}

// ---------------------------------------------------------------------------
// Editing
// ---------------------------------------------------------------------------

function simStartEdit(mode, text) {
	simCloseMenus()
	simClearClip()
	sim.point = null
	simSetMode(mode)
	sim.editor.value = text
	sim.formula.value = text
	simEditChanged()
}

// Returns false when the entry is an invalid formula and editing continues.
function simCommit() {
	if (sim.mode === 'ready') return true
	var text = sim.editor.value
	if (simIsFormula(text)) {
		var parsed = simParse(text)
		if (!parsed) {
			simShowNotice("There's a problem with this formula. Check it, for example =SUM(A1:A5), or press Esc to cancel.")
			if (document.activeElement !== sim.formula) simFocusGrid()
			return false
		}
		text = simJoinTokens(parsed.tokens)
	}
	simSetValue(sim.col, sim.row, text)
	simEndEdit()
	return true
}

function simCancel() {
	if (sim.mode === 'ready') return
	simEndEdit()
}

function simEndEdit() {
	sim.point = null
	sim.refLayer.textContent = ''
	simShowNotice('')
	simSetMode('ready')
	sim.editor.value = ''
	sim.editor.style.width = ''
	sim.formula.value = simValue(sim.col, sim.row)
}

function simClickCancel() {
	simCancel()
	simFocusGrid()
}

function simClickEnter() {
	simCommit()
	simFocusGrid()
}

function simEditChanged() {
	simShowNotice('')
	simGrowEditor()
	simShowRefs()
	simUpdateStatus()
}

// Outlines the cells a formula refers to while it is being edited.
function simShowRefs() {
	sim.refLayer.textContent = ''
	var text = sim.editor.value
	if (!simIsFormula(text)) return
	var tokens = simTokenize(text.substring(1)) || []
	var count = 0
	for (var i = 0; i < tokens.length; i++) {
		var t = tokens[i]
		if (t.type !== 'ref') continue
		var end = t
		if (tokens[i + 1] && tokens[i + 1].type === ':' && tokens[i + 2] && tokens[i + 2].type === 'ref') {
			end = tokens[i + 2]
			i += 2
		}
		var range = simRange(t.col, t.row, end.col, end.row)
		if (range.c1 >= SIM_COLS || range.r1 >= SIM_ROWS) continue
		range.c2 = simClampCol(range.c2)
		range.r2 = simClampRow(range.r2)
		simPlaceBox(simEl('div', 'sim-ref ref' + (count++ % 4), sim.refLayer), range)
	}
}

function simActiveInput() {
	return document.activeElement === sim.formula ? sim.formula : sim.editor
}

// True when clicking a cell should insert its reference into the formula.
function simCanPoint() {
	if (sim.mode === 'ready') return false
	var text = sim.editor.value
	if (text.charAt(0) !== '=') return false
	if (sim.point) return true
	var caret = simActiveInput().selectionStart
	return /[=(,:+\-*/^]\s*$/.test(text.substring(0, caret))
}

function simStartPoint(c, r) {
	var input = simActiveInput()
	if (!sim.point) {
		var text = sim.editor.value
		var caret = input.selectionStart
		sim.point = { before: text.substring(0, caret), after: text.substring(caret), input: input }
	}
	sim.point.col = c
	sim.point.row = r
	simUpdatePoint(c, r)
}

function simUpdatePoint(c, r) {
	var p = sim.point
	var range = simRange(p.col, p.row, c, r)
	var ref = simAddress(range.c1, range.r1)
	if (range.c1 !== range.c2 || range.r1 !== range.r2) ref += ':' + simAddress(range.c2, range.r2)
	sim.editor.value = sim.formula.value = p.before + ref + p.after
	var caret = p.before.length + ref.length
	p.input.setSelectionRange(caret, caret)
	simEditChanged()
}

function simGridDown(event) {
	var target = event.target
	if (target === sim.editor && sim.mode !== 'ready') {
		if (sim.mode === 'enter' && event.detail < 2) simSetMode('edit')
		sim.point = null
		simUpdateStatus()
		return
	}
	event.preventDefault()
	simCloseMenus()
	if (target.tagName === 'TD') {
		var c = target.simCol
		var r = target.simRow
		if (event.button === 0 && simCanPoint() && (c !== sim.col || r !== sim.row)) {
			simStartPoint(c, r)
			sim.drag = 'point'
			return
		}
		if (!simCommit()) return
		if (event.button === 2) {
			if (!simInRange(simSelection(), c, r)) simSelect(c, r)
		} else if (event.shiftKey) {
			simExtend(c, r, false)
			sim.drag = 'select'
		} else {
			simSelect(c, r)
			sim.drag = 'select'
		}
	} else if (target.classList.contains('sim-rowhead')) {
		if (!simCommit()) return
		var row = target.simRow
		if (event.button === 2) {
			if (!simRowsSelected() || !simInRange(simSelection(), 0, row)) simSelectRows(row, row)
		} else {
			simSelectRows(event.shiftKey ? sim.row : row, row)
			sim.drag = 'rows'
		}
	} else if (sim.mode !== 'ready' && document.activeElement === sim.formula) {
		if (!simCommit()) return
	}
	simFocusGrid()
}

function simGridOver(event) {
	if (sim.drag === 'rows') {
		if (event.target.simRow !== undefined) simExtend(SIM_COLS - 1, event.target.simRow, false)
		return
	}
	if (!sim.drag || event.target.tagName !== 'TD') return
	if (sim.drag === 'point' && sim.point) simUpdatePoint(event.target.simCol, event.target.simRow)
	else if (sim.drag === 'select') simExtend(event.target.simCol, event.target.simRow, false)
}

function simGridUp() {
	sim.drag = ''
}

function simGridContext(event) {
	event.preventDefault()
	if (sim.mode !== 'ready') return
	var entries
	if (event.target.classList.contains('sim-rowhead')) entries = simRowMenu()
	else if (event.target.tagName === 'TD') entries = simRowsSelected() ? simRowMenu() : simContextMenu
	else return
	var anchor = simEl('div', 'sim-anchor', sim.root)
	anchor.style.left = event.clientX + 'px'
	anchor.style.top = event.clientY + 'px'
	simOpenMenu(entries, anchor, 0, true)
	anchor.remove()
}

function simGridDblClick(event) {
	var target = event.target
	if (target.tagName !== 'TD' && target !== sim.editor) return
	if (sim.mode !== 'ready') return
	simStartEdit('edit', simValue(sim.col, sim.row))
	simFocusGrid()
	simCaretToEnd()
}

function simCaretToEnd() {
	var end = sim.editor.value.length
	sim.editor.setSelectionRange(end, end)
}

function simEditorCompose() {
	if (sim.mode === 'ready') {
		simCloseMenus()
		simClearClip()
		simSetMode('enter')
	}
}

function simEditorInput() {
	if (sim.mode === 'ready') {
		if (sim.editor.value === '') return
		simCloseMenus()
		simClearClip()
		simSetMode('enter')
	}
	sim.point = null
	sim.formula.value = sim.editor.value
	simEditChanged()
}

var simArrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

function simClearSelection() {
	var range = simSelection()
	simClearClip()
	for (var r = range.r1; r <= range.r2; r++) {
		for (var c = range.c1; c <= range.c2; c++) simStore(c, r, '')
	}
	simRecalc()
	sim.formula.value = ''
}

function simEditorKey(event) {
	var key = event.key
	if (event.isComposing) return
	var ctrl = event.ctrlKey || event.metaKey
	if (sim.mode === 'ready' && ctrl && !event.altKey) {
		var letter = key.toLowerCase()
		if (letter === 'c') {
			event.preventDefault()
			simCopy()
			return
		}
		if (letter === 'v') {
			event.preventDefault()
			simPaste()
			return
		}
	}
	if (key === 'Enter') {
		event.preventDefault()
		if (sim.mode === 'ready' && sim.clip) {
			simPaste()
			simClearClip()
			return
		}
		if (simCommit()) simMove(0, event.shiftKey ? -1 : 1)
	} else if (key === 'Tab') {
		event.preventDefault()
		if (simCommit()) simMove(event.shiftKey ? -1 : 1, 0)
	} else if (key === 'Escape') {
		event.preventDefault()
		if (sim.mode === 'ready') simClearClip()
		else simCancel()
	} else if (simArrows[key]) {
		if (sim.mode === 'edit') {
			sim.point = null
			simUpdateStatus()
			return
		}
		event.preventDefault()
		var d = simArrows[key]
		if (sim.mode === 'ready' && event.shiftKey) simExtend(sim.endCol + d[0], sim.endRow + d[1], true)
		else if (simCommit()) simMove(d[0], d[1])
	} else if (key === 'F2') {
		event.preventDefault()
		if (sim.mode === 'ready') {
			simStartEdit('edit', simValue(sim.col, sim.row))
			simCaretToEnd()
		} else {
			simSetMode(sim.mode === 'edit' ? 'enter' : 'edit')
		}
	} else if (sim.mode === 'ready') {
		if (key === 'Delete') {
			event.preventDefault()
			simClearSelection()
		} else if (key === 'Backspace') {
			event.preventDefault()
			simStartEdit('enter', '')
		} else if (key === 'Home') {
			event.preventDefault()
			simSelect(0, event.ctrlKey ? 0 : sim.row)
		}
	}
}

function simFormulaFocus(event) {
	simCloseMenus()
	if (sim.mode === 'ready') {
		simStartEdit('edit', simValue(sim.col, sim.row))
	} else {
		if (event.type === 'click') sim.point = null
		simSetMode('edit')
	}
}

function simFormulaInput() {
	if (sim.mode === 'ready') simSetMode('edit')
	sim.point = null
	sim.editor.value = sim.formula.value
	simEditChanged()
}

function simFormulaKey(event) {
	if (event.key === 'Enter' || event.key === 'Tab' || event.key === 'Escape') {
		simEditorKey(event)
		if (sim.mode === 'ready') simFocusGrid()
	}
}

// ---------------------------------------------------------------------------
// Instructions and tests (loaded from the step and test tables)
// ---------------------------------------------------------------------------

var lesson = {
	steps: [],
	current: -1,
	panel: null,
	ready: false,
	queue: [],
	saving: false
}

function simReadJSON(text, fallback) {
	if (!text) return fallback
	try {
		return JSON.parse(text) || fallback
	} catch (e) {
		return fallback
	}
}

function simBuildLesson() {
	lesson.start = simStartSheet(simReadJSON(sim.root.getAttribute('data-start'), {}))
	lesson.steps = simReadJSON(sim.root.getAttribute('data-steps'), [])
	if (!lesson.steps.length) {
		simRestoreSheet(lesson.start)
		return
	}

	lesson.panel = simEl('section', 'lesson', sim.root.parentNode)
	lesson.panel.setAttribute('role', 'dialog')
	lesson.panel.setAttribute('aria-modal', 'false')
	lesson.panel.setAttribute('aria-labelledby', 'lessonTitle')

	var bar = simEl('div', 'lesson-bar', lesson.panel)
	bar.edges = 'move'
	bar.tabIndex = 0
	bar.setAttribute('aria-label', 'Move instructions. Use the arrow keys to move, or Shift and the arrow keys to resize.')
	bar.addEventListener('pointerdown', simLessonDragStart)
	bar.addEventListener('keydown', simLessonBarKey)
	simEl('h2', 'lesson-title', bar, 'Instructions').id = 'lessonTitle'
	lesson.count = simEl('span', 'lesson-count', bar)
	var close = simEl('button', 'lesson-close', bar)
	close.type = 'button'
	close.setAttribute('aria-label', 'Close instructions')
	close.title = 'Close'
	simIcon('x-lg', close)
	close.addEventListener('click', simCloseLesson)

	var content = simEl('div', 'lesson-content', lesson.panel)
	var edges = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']
	for (var e = 0; e < edges.length; e++) {
		var handle = simEl('div', 'lesson-edge edge-' + edges[e], lesson.panel)
		handle.edges = edges[e]
		handle.addEventListener('pointerdown', simLessonDragStart)
	}

	var actions = sim.root.querySelector('.sim-actions')
	lesson.opener = simButton('sim-topbtn sim-lesson-btn', null)
	actions.insertBefore(lesson.opener, actions.firstChild)
	simIcon('list-check', lesson.opener)
	simEl('span', '', lesson.opener, 'Instructions')
	lesson.opener.addEventListener('click', simToggleLesson)

	var list = simEl('ol', 'lesson-steps', content)
	for (var i = 0; i < lesson.steps.length; i++) {
		var step = lesson.steps[i]
		step.text = String(step.text)
		step.hint = step.hint === undefined || step.hint === null ? '' : String(step.hint)
		step.done = !!+step.done
		step.credited = step.done // credit is kept when the student starts over
		step.el = simEl('li', 'lesson-step', list)
		step.mark = simEl('span', 'lesson-mark', step.el)
		var body = simEl('div', 'lesson-body', step.el)
		simEl('div', 'lesson-text', body, step.text)
		step.feedback = simEl('div', 'lesson-feedback', body)
		step.feedback.setAttribute('aria-live', 'polite')
		if (step.hint) {
			step.hintBtn = simEl('button', 'lesson-hint-btn', body, 'Hint')
			step.hintBtn.type = 'button'
			step.hintBtn.setAttribute('aria-expanded', 'false')
			step.hintBtn.step = step
			step.hintBtn.addEventListener('mousedown', simKeepFocus)
			step.hintBtn.addEventListener('click', simToggleHint)
			step.hintEl = simEl('div', 'lesson-hint', body, step.hint)
			step.hintEl.hidden = true
		}
	}
	lesson.error = simEl('div', 'lesson-error', content)
	lesson.error.setAttribute('role', 'alert')
	lesson.error.hidden = true
	lesson.finish = simEl('div', 'lesson-finish', content)
	simEl('p', '', lesson.finish, 'Well done! You completed every step.')
	var home = simEl('a', 'lesson-home', lesson.finish, 'Back to assignments')
	home.href = sim.root.getAttribute('data-home') || '../'

	var foot = simEl('div', 'lesson-foot', lesson.panel)
	lesson.restart = simEl('div', 'lesson-restart', foot)
	var restartBtn = simLessonButton(lesson.restart, 'Start over', simAskRestart)
	restartBtn.insertBefore(simIcon('arrow-counterclockwise'), restartBtn.firstChild)
	lesson.kept = simEl('span', 'lesson-kept', lesson.restart, 'Your earned credit is kept.')
	lesson.confirm = simEl('div', 'lesson-confirm', foot)
	lesson.confirm.hidden = true
	simEl('div', '', lesson.confirm, 'Reset the sheet and go back to step 1? You keep any credit you have earned.')
	simLessonButton(lesson.confirm, 'Yes, start over', simRestartLesson).classList.add('primary')
	simLessonButton(lesson.confirm, 'Cancel', simCancelRestart)

	simRestoreSheet(simReadJSON(sim.root.getAttribute('data-sheet'), lesson.start))
	simShowLesson()
}

function simLessonButton(parent, label, handler) {
	var button = simEl('button', 'lesson-hint-btn', parent, label)
	button.type = 'button'
	button.addEventListener('click', handler)
	return button
}

function simShowRestartConfirm(show) {
	lesson.confirm.hidden = !show
	lesson.restart.hidden = show
}

function simAskRestart() {
	simShowRestartConfirm(true)
	lesson.confirm.querySelector('button').focus()
}

function simCancelRestart() {
	simShowRestartConfirm(false)
	simFocusGrid()
}

// Resets the sheet to its starting cells and replays the steps. Credit already earned is kept.
function simRestartLesson() {
	simCancel()
	simCloseMenus()
	simClearClip()
	for (var address in sim.values) {
		var pos = simParseAddress(address)
		simRender(pos.col, pos.row, '', '')
	}
	sim.values = {}
	for (var i = 0; i < lesson.steps.length; i++) {
		var step = lesson.steps[i]
		step.done = false
		step.before = null
		if (step.hintBtn) {
			step.hintEl.hidden = true
			step.hintBtn.textContent = 'Hint'
			step.hintBtn.setAttribute('aria-expanded', 'false')
		}
	}
	simShowRestartConfirm(false)
	simShowLesson()
	simRestoreSheet(lesson.start)
	simSelect(0, 0)
	simFocusGrid()
}

// Floating instructions window -------------------------------------------

var LESSON_MIN_W = 220
var LESSON_MIN_H = 140

function simLessonTop() {
	return Math.max(0, sim.root.getBoundingClientRect().top)
}

// Centers the window horizontally, below the formula bar.
function simPlaceLesson() {
	var grid = sim.scroller.getBoundingClientRect()
	var width = Math.min(300, window.innerWidth - 16)
	var top = grid.top + 30
	var height = Math.min(lesson.panel.offsetHeight + 24, window.innerHeight - top - 70)
	simSetLessonBox((window.innerWidth - width) / 2, top, width, Math.max(height, 240))
	simSetLessonOpen(true)
}

function simSetLessonBox(x, y, w, h) {
	var minY = simLessonTop()
	var maxW = window.innerWidth
	var maxH = window.innerHeight - minY
	w = Math.min(maxW, Math.max(LESSON_MIN_W, w))
	h = Math.min(maxH, Math.max(LESSON_MIN_H, h))
	x = Math.max(0, Math.min(maxW - w, x))
	y = Math.max(minY, Math.min(window.innerHeight - h, y))
	lesson.box = { x: x, y: y, w: w, h: h }
	var s = lesson.panel.style
	s.left = x + 'px'
	s.top = y + 'px'
	s.width = w + 'px'
	s.height = h + 'px'
}

function simKeepLessonOnScreen() {
	if (lesson.box) simSetLessonBox(lesson.box.x, lesson.box.y, lesson.box.w, lesson.box.h)
}

function simSetLessonOpen(open) {
	lesson.panel.hidden = !open
	lesson.opener.classList.toggle('open', open)
	lesson.opener.setAttribute('aria-expanded', open ? 'true' : 'false')
}

function simToggleLesson() {
	simSetLessonOpen(lesson.panel.hidden)
	simFocusGrid()
}

function simCloseLesson() {
	simShowRestartConfirm(false)
	simSetLessonOpen(false)
	simFocusGrid()
}

function simLessonDragStart(event) {
	if (event.button !== 0 || event.target.closest('.lesson-close')) return
	event.preventDefault()
	lesson.drag = { edges: event.currentTarget.edges, x: event.clientX, y: event.clientY, box: lesson.box }
	try {
		event.currentTarget.setPointerCapture(event.pointerId)
	} catch (e) {
		// Dragging still works through the document listeners.
	}
	document.addEventListener('pointermove', simLessonDragMove)
	document.addEventListener('pointerup', simLessonDragEnd)
	document.addEventListener('pointercancel', simLessonDragEnd)
	lesson.panel.classList.add('dragging')
}

function simLessonDragMove(event) {
	var d = lesson.drag
	if (!d) return
	var b = d.box
	var dx = event.clientX - d.x
	var dy = event.clientY - d.y
	if (d.edges === 'move') {
		simSetLessonBox(b.x + dx, b.y + dy, b.w, b.h)
		return
	}
	var left = b.x, top = b.y, right = b.x + b.w, bottom = b.y + b.h
	if (d.edges.indexOf('e') >= 0) right = Math.min(window.innerWidth, Math.max(left + LESSON_MIN_W, right + dx))
	if (d.edges.indexOf('s') >= 0) bottom = Math.min(window.innerHeight, Math.max(top + LESSON_MIN_H, bottom + dy))
	if (d.edges.indexOf('w') >= 0) left = Math.max(0, Math.min(right - LESSON_MIN_W, left + dx))
	if (d.edges.indexOf('n') >= 0) top = Math.max(simLessonTop(), Math.min(bottom - LESSON_MIN_H, top + dy))
	simSetLessonBox(left, top, right - left, bottom - top)
}

function simLessonDragEnd() {
	lesson.drag = null
	lesson.panel.classList.remove('dragging')
	document.removeEventListener('pointermove', simLessonDragMove)
	document.removeEventListener('pointerup', simLessonDragEnd)
	document.removeEventListener('pointercancel', simLessonDragEnd)
}

function simLessonBarKey(event) {
	var d = simArrows[event.key]
	if (!d || event.target !== event.currentTarget) return
	event.preventDefault()
	var b = lesson.box
	if (event.shiftKey) simSetLessonBox(b.x, b.y, b.w + d[0] * 20, b.h + d[1] * 20)
	else simSetLessonBox(b.x + d[0] * 20, b.y + d[1] * 20, b.w, b.h)
}

// Steps ---------------------------------------------------------------------

// Keeps only cells A1:A5 from the sheet carried over from sim2.
function simStartSheet(previous) {
	var sheet = {}
	for (var r = 0; r < 5; r++) {
		var address = simAddress(0, r)
		if (previous[address]) sheet[address] = String(previous[address])
	}
	return sheet
}

function simRestoreSheet(sheet) {
	for (var address in sheet) {
		if (!/^[A-Z]\d+$/.test(address)) continue
		var pos = simParseAddress(address)
		if (pos.row < 0 || pos.row >= 1000) continue
		while (pos.row >= SIM_ROWS) simAddGridRow(SIM_ROWS++)
		simStore(pos.col, pos.row, String(sheet[address]))
	}
	simRecalc()
}

function simToggleHint(event) {
	var step = event.currentTarget.step
	step.hintEl.hidden = !step.hintEl.hidden
	step.hintBtn.setAttribute('aria-expanded', step.hintEl.hidden ? 'false' : 'true')
	step.hintBtn.textContent = step.hintEl.hidden ? 'Hint' : 'Hide hint'
	if (!step.hintEl.hidden) simRevealHint(step)
}

// Scrolls the instructions just far enough to show a newly opened hint.
// A hint taller than the window is shown from its top.
function simRevealHint(step) {
	var content = lesson.panel.querySelector('.lesson-content')
	var gap = 12
	var viewTop = content.getBoundingClientRect().top
	var viewBottom = viewTop + content.clientHeight
	var below = step.el.getBoundingClientRect().bottom + gap - viewBottom
	var above = step.hintEl.getBoundingClientRect().top - gap - viewTop
	if (below > 0) content.scrollTop += Math.max(0, Math.min(below, above))
}

function simShowLesson() {
	lesson.current = -1
	var finished = 0
	for (var i = 0; i < lesson.steps.length; i++) {
		var step = lesson.steps[i]
		if (step.done) finished++
		var current = !step.done && lesson.current < 0
		if (current) lesson.current = i
		step.el.classList.toggle('done', step.done)
		step.el.classList.toggle('current', current)
		if (current) step.el.setAttribute('aria-current', 'step')
		else step.el.removeAttribute('aria-current')
		step.mark.textContent = ''
		if (step.done) {
			simIcon('check-lg', step.mark)
			step.mark.setAttribute('aria-label', 'Completed')
		} else {
			step.mark.textContent = String(i + 1)
		}
		step.feedback.textContent = ''
		if (step.hintBtn) {
			step.hintBtn.hidden = !current
			if (!current) step.hintEl.hidden = true
		}
	}
	lesson.finish.hidden = lesson.current >= 0
	lesson.kept.hidden = !(lesson.current >= 0 && lesson.steps[lesson.current].credited)
	lesson.count.textContent = finished + ' of ' + lesson.steps.length
	if (lesson.ready) {
		if (lesson.current < 0) simSetLessonOpen(true)
		var target = lesson.current < 0 ? lesson.finish : lesson.steps[lesson.current].el
		target.scrollIntoView({ block: 'nearest' })
	}
}

function simCheckSteps() {
	if (!lesson.ready) return
	while (lesson.current >= 0) {
		var step = lesson.steps[lesson.current]
		var passed = step.tests.length > 0
		var message = ''
		// Remember what the target cells held when this step began, so that
		// feedback waits until the student changes one of them.
		if (!step.before) {
			step.before = {}
			for (var b = 0; b < step.tests.length; b++) step.before[b] = sim.values[step.tests[b].cell] || ''
		}
		for (var i = 0; i < step.tests.length; i++) {
			var result = simRunTest(step.tests[i])
			if (result.pass) continue
			passed = false
			if ((sim.values[step.tests[i].cell] || '') === step.before[i]) continue
			if (!message) message = result.message
		}
		if (!passed) {
			step.feedback.textContent = message
			return
		}
		step.done = true
		if (!step.credited) {
			step.credited = true
			lesson.queue.push({ stepid: step.id, sheet: JSON.stringify(sim.values) })
		}
		simShowLesson()
		simSaveNext()
	}
}

// While a step is in progress, rows may only be inserted where doing so
// satisfies more of that step's formula tests. Other tests are ignored because
// shifting data can satisfy them by accident. After the last step, any row is allowed.
function simAllowInsert(at, count) {
	if (!lesson.ready || lesson.current < 0) return true
	var step = lesson.steps[lesson.current]
	if (simInsertHelps(step, at, count)) return true
	var wanted = -1
	for (var r = 0; r < SIM_ROWS && wanted < 0; r++) {
		if (simInsertHelps(step, r, 1)) wanted = r
	}
	step.feedback.textContent = wanted < 0
		? 'This step does not ask you to insert a row.'
		: 'That would insert in the wrong place. Right click on row ' + (wanted + 1) + ' and choose Insert 1 Row Above.'
	simSetLessonOpen(true)
	step.el.scrollIntoView({ block: 'nearest' })
	return false
}

function simInsertHelps(step, at, count) {
	var saved = sim.values
	var before = simCountPassed(step)
	var moved = {}
	for (var address in saved) {
		var pos = simParseAddress(address)
		var row = pos.row >= at ? pos.row + count : pos.row
		moved[simAddress(pos.col, row)] = simInsertRowsInFormula(saved[address], at, count)
	}
	sim.values = moved
	var after = simCountPassed(step)
	sim.values = saved
	return after > before
}

function simCountPassed(step) {
	var n = 0
	for (var i = 0; i < step.tests.length; i++) {
		if (step.tests[i].type === 'formula' && simRunTest(step.tests[i]).pass) n++
	}
	return n
}

// An empty target cell fails quietly; a wrong entry explains what is expected.
function simRunTest(test) {
	var cell = String(test.cell)
	var expected = test.value === undefined || test.value === null ? '' : String(test.value).trim()
	var raw = sim.values[cell] || ''
	var ok = { pass: true, message: '' }
	var fail = { pass: false, message: '' }
	if (!raw.trim()) return fail

	if (test.type === 'number') {
		if (simIsFormula(raw) || !simIsNumber(raw)) {
			fail.message = 'Cell ' + cell + ' needs a number.'
			return fail
		}
		if (expected && Math.abs(simToNumber(raw) - simToNumber(expected)) > 1e-9) {
			fail.message = 'Cell ' + cell + ' should be ' + expected + '.'
			return fail
		}
		return ok
	}
	if (test.type === 'text') {
		if (simIsFormula(raw) || simIsNumber(raw)) {
			fail.message = 'Cell ' + cell + ' needs text.'
			return fail
		}
		if (expected && raw.trim().toLowerCase() !== expected.toLowerCase()) {
			fail.message = 'Cell ' + cell + ' should say "' + expected + '".'
			return fail
		}
		return ok
	}
	if (test.type === 'formula') {
		var want = simParse(expected)
		if (!want) {
			fail.message = 'The test for cell ' + cell + ' has an invalid formula.'
			return fail
		}
		var kind = want.tree.op === 'call' ? want.tree.name + ' formula' : 'formula'
		var got = simIsFormula(raw) ? simParse(raw) : null
		if (!got || (want.tree.op === 'call' && (got.tree.op !== 'call' || got.tree.name !== want.tree.name))) {
			fail.message = 'Cell ' + cell + ' needs a ' + kind + '.'
			return fail
		}
		if (simFormulaKeyOf(got.tree) !== simFormulaKeyOf(want.tree)) {
			fail.message = 'Check the cells used in the ' + kind + ' in ' + cell + '.'
			return fail
		}
		return ok
	}
	fail.message = 'Unknown test type "' + test.type + '".'
	return fail
}

// Two formulas are equivalent when this description of them matches.
function simFormulaKeyOf(node) {
	switch (node.op) {
		case 'num': return String(node.value)
		case 'err': return node.value
		case 'ref': return simAddress(node.col, node.row)
		case 'range': return simAddress(node.range.c1, node.range.r1) + ':' + simAddress(node.range.c2, node.range.r2)
		case 'pos': return simFormulaKeyOf(node.left)
		case 'neg':
		case '%': return node.op + '(' + simFormulaKeyOf(node.left) + ')'
		case 'call':
			var parts = []
			for (var i = 0; i < node.args.length; i++) {
				if (node.name === 'SUM') simCollectSum(node.args[i], parts)
				else parts.push(simFormulaKeyOf(node.args[i]))
			}
			if (node.name === 'SUM') parts.sort()
			return node.name + '(' + parts.join(',') + ')'
	}
	var sides = [simFormulaKeyOf(node.left), simFormulaKeyOf(node.right)]
	if (node.op === '+' || node.op === '*') sides.sort()
	return '(' + sides.join(node.op) + ')'
}

function simCollectSum(node, parts) {
	if (node.op === 'call' && node.name === 'SUM') {
		for (var i = 0; i < node.args.length; i++) simCollectSum(node.args[i], parts)
	} else if (node.op === 'range') {
		var g = node.range
		if ((g.c2 - g.c1 + 1) * (g.r2 - g.r1 + 1) > 5000) {
			parts.push(simFormulaKeyOf(node))
			return
		}
		for (var r = g.r1; r <= g.r2; r++) {
			for (var c = g.c1; c <= g.c2; c++) parts.push(simAddress(c, r))
		}
	} else {
		parts.push(simFormulaKeyOf(node))
	}
}

// Saves finished steps one at a time so they are recorded in order.
function simSaveNext() {
	if (lesson.saving || !lesson.queue.length) return
	lesson.saving = true
	var item = lesson.queue[0]
	var form = { body: new URLSearchParams() }
	form.body.set('id', app.id)
	form.body.set('actid', app.actid)
	form.body.set('stepid', item.stepid)
	form.body.set('sheet', item.sheet)
	fetch('done.cfm', form).then(text_done).then(simSaved).catch(simSaveFailed)
}

function simSaved(response) {
	var pct = parseFloat(response)
	if (isNaN(pct)) throw new Error('Unexpected response')
	lesson.queue.shift()
	lesson.saving = false
	lesson.error.hidden = true
	var bar = $('.progress-bar')
	if (bar.length && pct >= (+bar.attr('aria-valuenow') || 0)) {
		bar.css('width', Math.min(100, pct) + '%')
			.attr('aria-valuenow', pct)
			.text(pct ? pct + '%' : '')
		if (pct >= 100) bar.removeClass('bg-primary').addClass('bg-success')
	}
	simSaveNext()
}

function simSaveFailed() {
	lesson.saving = false
	lesson.error.textContent = 'Your progress could not be saved. '
	var retry = simEl('button', 'lesson-hint-btn', lesson.error, 'Try again')
	retry.type = 'button'
	retry.addEventListener('click', simSaveNext)
	lesson.error.hidden = false
	simSetLessonOpen(true)
	lesson.error.scrollIntoView({ block: 'nearest' })
}

// ---------------------------------------------------------------------------
// Start up
// ---------------------------------------------------------------------------

function simFitHeight() {
	var top = sim.root.getBoundingClientRect().top + window.scrollY
	sim.root.style.height = Math.max(420, window.innerHeight - top) + 'px'
	simKeepLessonOnScreen()
}

function simResize() {
	simCloseMenus()
	simFitHeight()
	simUpdateScrollButtons()
	simPlaceOutline()
	if (sim.mode !== 'ready') simGrowEditor()
}

function simInit() {
	simBuildHeader()
	simBuildFormulaBar()
	simBuildGrid()
	simBuildLesson()
	sim.measure = simEl('span', 'sim-measure', sim.root)
	sim.root.addEventListener('mousedown', simRootDown)
	document.addEventListener('mousedown', simDocumentDown, true)
	document.addEventListener('keydown', simDocumentKey, true)
	window.addEventListener('resize', simResize)
	window.addEventListener('load', simUpdateScrollButtons)
	if (document.fonts) document.fonts.ready.then(simUpdateScrollButtons)
	simShowTab(0)
	simSetMode('ready')
	simFitHeight()
	simSelect(0, 0)
	simFocusGrid()
	if (lesson.panel) {
		simPlaceLesson()
		lesson.ready = true
		simCheckSteps()
	}
}

function simRootDown(event) {
	if (event.target === sim.formula || event.target === sim.editor) return
	if (event.target === sim.scroller || event.target === sim.ribbon) return
	event.preventDefault()
}

simInit()
