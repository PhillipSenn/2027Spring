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
// `icon` is a Bootstrap Icons name, or literal text when it starts with "=".
//
// Menu entries:
//   'Text'                    a command
//   '-'                       a divider
//   '#Text'                   a heading
//   { label, menu: [ ... ] }  a nested submenu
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
				'Paste', 'Paste Special...', '-', 'Values Only', 'Formulas Only', 'Formatting Only', 'Link to Source', 'Transpose Rows and Columns'
			] },
			{ stack: [
				{ label: 'Cut', icon: 'scissors', color: '#c4314b' },
				{ label: 'Copy', icon: 'copy' },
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

function simOpenMenu(entries, owner, level) {
	simCloseMenus(level)
	var menu = simEl('div', 'sim-menu', sim.root)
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
	if (entry.icon) simIcon(entry.icon, iconBox)
	simEl('span', 'sim-menu-label', item, entry.label)
	if (entry.menu) {
		item.entries = entry.menu
		item.setAttribute('aria-haspopup', 'menu')
		item.setAttribute('aria-expanded', 'false')
		simIcon('chevron-right', item).classList.add('sim-menu-more')
	}
	item.addEventListener('click', simChooseMenuItem)
	item.addEventListener('mouseenter', simHoverMenuItem)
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
		simOpenMenu(item.entries, item, level)
	} else {
		simCloseMenus(level)
	}
}

function simChooseMenuItem(event) {
	var item = event.currentTarget
	if (item.entries) {
		var level = item.closest('.sim-menu').level + 1
		var sub = item.classList.contains('open') ? sim.menus[level] : simOpenMenu(item.entries, item, level)
		if (event.detail === 0) simFocusMenuItem(sub, 0)
		return
	}
	simCloseMenus()
	simFocusGrid()
}

function simToggleMenu(event) {
	var owner = event.currentTarget
	simCommit()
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
	return Array.prototype.slice.call(menu.querySelectorAll('[role=menuitem]'))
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
		simFocusMenuItem(simOpenMenu(event.target.entries, event.target, menu.level + 1), 0)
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
	simCommit()
	simCloseMenus()
	simShowTab(event.currentTarget.tabIndexNo)
}

function simPlainCommand() {
	simCommit()
	simCloseMenus()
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

	var body = simEl('tbody', '', table)
	for (var r = 0; r < SIM_ROWS; r++) {
		var tr = simEl('tr', '', body)
		var rh = simEl('th', 'sim-rowhead', tr, String(r + 1))
		rh.scope = 'row'
		sim.rowHeads.push(rh)
		var rowCells = []
		for (c = 0; c < SIM_COLS; c++) {
			var td = simEl('td', '', tr)
			td.simCol = c
			td.simRow = r
			rowCells.push(td)
		}
		sim.cells.push(rowCells)
	}
	sheet.addEventListener('mousedown', simGridDown)
	sheet.addEventListener('dblclick', simGridDblClick)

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
	simEl('span', 'sim-zoom', status, '\u2212\u2003 100% \u2003+')
}

function simColName(c) {
	return String.fromCharCode(65 + c)
}

function simAddress(c, r) {
	return simColName(c) + (r + 1)
}

function simIsNumber(text) {
	var t = text.trim()
	if (!/\d/.test(t)) return false
	return /^(?:[+-]?\$?|\$[+-])(?:\d{1,3}(?:,\d{3})+|\d*)(?:\.\d*)?%?$/.test(t)
}

function simValue(c, r) {
	return sim.values[simAddress(c, r)] || ''
}

function simSetValue(c, r, text) {
	var address = simAddress(c, r)
	var cell = sim.cells[r][c]
	if (text === '') {
		delete sim.values[address]
	} else {
		sim.values[address] = text
	}
	cell.textContent = text
	cell.classList.toggle('num', simIsNumber(text))
}

function simSetMode(mode) {
	sim.mode = mode
	var editing = mode !== 'ready'
	sim.outline.classList.toggle('editing', editing)
	sim.cancelBtn.disabled = !editing
	sim.enterBtn.disabled = !editing
	sim.status.textContent = mode === 'enter' ? 'Enter' : mode === 'edit' ? 'Edit' : 'Ready'
}

function simFocusGrid() {
	sim.editor.focus({ preventScroll: true })
}

function simPlaceOutline() {
	var cell = sim.cells[sim.row][sim.col]
	sim.outline.style.left = (cell.offsetLeft - 1) + 'px'
	sim.outline.style.top = (cell.offsetTop - 1) + 'px'
	sim.outline.style.width = (cell.offsetWidth + 1) + 'px'
	sim.outline.style.height = (cell.offsetHeight + 1) + 'px'
	sim.editor.style.width = ''
}

function simGrowEditor() {
	var cell = sim.cells[sim.row][sim.col]
	var base = cell.offsetWidth - 3
	sim.measure.textContent = sim.editor.value
	var needed = sim.measure.offsetWidth + 14
	sim.editor.style.width = Math.max(base, needed) + 'px'
}

function simSelect(c, r) {
	sim.colHeads[sim.col].classList.remove('sel')
	sim.rowHeads[sim.row].classList.remove('sel')
	sim.cells[sim.row][sim.col].removeAttribute('aria-selected')
	sim.col = Math.max(0, Math.min(SIM_COLS - 1, c))
	sim.row = Math.max(0, Math.min(SIM_ROWS - 1, r))
	sim.colHeads[sim.col].classList.add('sel')
	sim.rowHeads[sim.row].classList.add('sel')
	sim.cells[sim.row][sim.col].setAttribute('aria-selected', 'true')
	sim.nameBox.textContent = simAddress(sim.col, sim.row)
	sim.formula.value = simValue(sim.col, sim.row)
	sim.editor.value = ''
	simPlaceOutline()
	simScrollIntoView()
}

function simScrollIntoView() {
	var cell = sim.cells[sim.row][sim.col]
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

function simStartEdit(mode, text) {
	simCloseMenus()
	simSetMode(mode)
	sim.editor.value = text
	sim.formula.value = text
	simGrowEditor()
}

function simCommit() {
	if (sim.mode === 'ready') return
	simSetValue(sim.col, sim.row, sim.editor.value)
	simEndEdit()
}

function simCancel() {
	if (sim.mode === 'ready') return
	simEndEdit()
}

function simEndEdit() {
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

function simGridDown(event) {
	var target = event.target
	if (target === sim.editor && sim.mode !== 'ready') {
		if (sim.mode === 'enter' && event.detail < 2) simSetMode('edit')
		return
	}
	event.preventDefault()
	simCloseMenus()
	if (target.tagName === 'TD') {
		simCommit()
		simSelect(target.simCol, target.simRow)
	} else if (sim.mode !== 'ready' && document.activeElement === sim.formula) {
		simCommit()
	}
	simFocusGrid()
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
		simSetMode('enter')
	}
}

function simEditorInput() {
	if (sim.mode === 'ready') {
		if (sim.editor.value === '') return
		simCloseMenus()
		simSetMode('enter')
	}
	sim.formula.value = sim.editor.value
	simGrowEditor()
}

var simArrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

function simEditorKey(event) {
	var key = event.key
	if (event.isComposing) return
	if (key === 'Enter') {
		event.preventDefault()
		simCommit()
		simMove(0, event.shiftKey ? -1 : 1)
	} else if (key === 'Tab') {
		event.preventDefault()
		simCommit()
		simMove(event.shiftKey ? -1 : 1, 0)
	} else if (key === 'Escape') {
		event.preventDefault()
		simCancel()
	} else if (simArrows[key]) {
		if (sim.mode === 'edit') return
		event.preventDefault()
		simCommit()
		simMove(simArrows[key][0], simArrows[key][1])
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
			simSetValue(sim.col, sim.row, '')
			sim.formula.value = ''
		} else if (key === 'Backspace') {
			event.preventDefault()
			simStartEdit('enter', '')
		} else if (key === 'Home') {
			event.preventDefault()
			simSelect(0, event.ctrlKey ? 0 : sim.row)
		}
	}
}

function simFormulaFocus() {
	simCloseMenus()
	if (sim.mode === 'ready') simStartEdit('edit', simValue(sim.col, sim.row))
	else simSetMode('edit')
}

function simFormulaInput() {
	if (sim.mode === 'ready') simSetMode('edit')
	sim.editor.value = sim.formula.value
	simGrowEditor()
}

function simFormulaKey(event) {
	if (event.key === 'Enter' || event.key === 'Tab' || event.key === 'Escape') {
		simEditorKey(event)
		simFocusGrid()
	}
}

// ---------------------------------------------------------------------------
// Start up
// ---------------------------------------------------------------------------

function simFitHeight() {
	var top = sim.root.getBoundingClientRect().top + window.scrollY
	sim.root.style.height = Math.max(420, window.innerHeight - top) + 'px'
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
}

function simRootDown(event) {
	if (event.target === sim.formula || event.target === sim.editor) return
	if (event.target === sim.scroller || event.target === sim.ribbon) return
	event.preventDefault()
}

simInit()
