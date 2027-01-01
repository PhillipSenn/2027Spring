// Check-mode Excel activity: no instructions until the student presses Save.

function iykykEl(tag, className, parent, text) {
	var el = document.createElement(tag)
	if (className) el.className = className
	if (text) el.textContent = text
	if (parent) parent.appendChild(el)
	return el
}

function iykykIcon(name, parent) {
	var icon = iykykEl('i', 'bi bi-' + name, parent)
	icon.setAttribute('aria-hidden', 'true')
	return icon
}

function iykykRunTest(test) {
	if (test.type === 'notalign') {
		simFlushSheet()
		var pos = simParseAddress(String(test.cell).toUpperCase())
		var align = simFormat(pos.col, pos.row).align
		return align !== String(test.value || '').toLowerCase()
	}
	return simRunTest(test).pass
}

function iykykStepDone(step) {
	if (!step.tests || !step.tests.length) return false
	for (var i = 0; i < step.tests.length; i++) {
		if (!iykykRunTest(step.tests[i])) return false
	}
	return true
}

var iykyk = {
	steps: [],
	back: null,
	dialog: null,
	list: null,
	summary: null,
	error: null,
	opener: null,
	restartBtn: null,
	restartBack: null,
	restartDialog: null,
	restartError: null,
	restarting: false,
	queue: [],
	saving: false
}

function iykykClose() {
	if (!iykyk.back) return
	iykyk.back.hidden = true
	if (iykyk.opener) iykyk.opener.focus()
	simFocusGrid()
}

function iykykShow() {
	simFlushSheet()
	simRecalc()
	var finished = 0
	iykyk.list.innerHTML = ''
	for (var i = 0; i < iykyk.steps.length; i++) {
		var step = iykyk.steps[i]
		var done = iykykStepDone(step)
		if (done) finished++
		if (done && step.id && !step.credited) {
			step.credited = true
			iykyk.queue.push({ stepid: step.id, sheet: simSaveSheet() })
		}
		var item = iykykEl('li', 'iykyk-item' + (done ? ' done' : ''), iykyk.list)
		var mark = iykykEl('span', 'iykyk-mark', item)
		if (done) {
			iykykIcon('check-lg', mark)
			mark.setAttribute('aria-label', 'Completed')
		} else {
			mark.setAttribute('aria-label', 'Not completed')
		}
		iykykEl('span', 'iykyk-text', item, step.text)
	}
	if (finished === iykyk.steps.length) {
		iykyk.summary.textContent = 'All of these are complete.'
	} else {
		iykyk.summary.textContent = finished + ' of ' + iykyk.steps.length + ' complete. The items without a check still need to be done.'
	}
	iykyk.back.hidden = false
	iykyk.dialog.querySelector('.iykyk-close').focus()
	iykykSaveNext()
}

function iykykField(name) {
	var field = document.querySelector('[name="' + name + '"]')
	return field ? field.value : ''
}

function iykykSaveNext() {
	if (iykyk.saving || !iykyk.queue.length) return
	iykyk.saving = true
	var item = iykyk.queue[0]
	var body = new URLSearchParams()
	body.set('id', iykykField('id'))
	body.set('actid', iykykField('actid'))
	body.set('stepid', item.stepid)
	body.set('sheet', item.sheet)
	fetch(sim.root.getAttribute('data-done') || '../Excel/done.cfm', { method: 'post', body: body }).then(function (response) {
		if (!response.ok) throw new Error('HTTP ' + response.status)
		return response.text()
	}).then(iykykSaved).catch(iykykSaveFailed)
}

function iykykSaved(response) {
	var pct = parseFloat(response)
	if (isNaN(pct)) {
		iykykSaveFailed()
		return
	}
	iykyk.queue.shift()
	iykyk.saving = false
	if (iykyk.error) iykyk.error.hidden = true
	iykykShowProgress(pct)
	iykykSaveNext()
}

function iykykSaveFailed() {
	iykyk.saving = false
	if (!iykyk.error) return
	iykyk.error.textContent = 'Your progress could not be saved. '
	var retry = iykykEl('button', 'iykyk-retry', iykyk.error, 'Try again')
	retry.type = 'button'
	retry.addEventListener('click', iykykSaveNext)
	iykyk.error.hidden = false
}

function iykykShowProgress(pct) {
	var bar = document.querySelector('.progress-bar')
	if (!bar) return
	bar.style.width = Math.min(100, pct) + '%'
	bar.setAttribute('aria-valuenow', pct)
	bar.textContent = pct ? pct + '%' : ''
	if (pct >= 100) {
		bar.classList.remove('bg-primary')
		bar.classList.add('bg-success')
	} else {
		bar.classList.remove('bg-success')
		bar.classList.add('bg-primary')
	}
}

function iykykAskRestart() {
	if (!iykyk.restartBack || iykyk.restarting) return
	if (iykyk.back) iykyk.back.hidden = true
	if (iykyk.restartError) iykyk.restartError.hidden = true
	iykyk.restartBack.hidden = false
	iykyk.restartDialog.querySelector('.iykyk-restart-yes').focus()
}

function iykykCancelRestart() {
	if (!iykyk.restartBack || iykyk.restarting) return
	iykyk.restartBack.hidden = true
	if (iykyk.restartBtn) iykyk.restartBtn.focus()
	simFocusGrid()
}

function iykykRestartSheet() {
	simCancel()
	simCloseMenus()
	simCloseNumDialog()
	simClearClip()
	simClearGrid()
	sim.values = {}
	simResetWorkbook()
	simRestoreSheet(lesson.start)
	simSelect(0, 0)
	for (var i = 0; i < iykyk.steps.length; i++) {
		iykyk.steps[i].credited = false
		iykyk.steps[i].done = 0
	}
	iykyk.queue = []
	iykyk.saving = false
	iykykShowProgress(0)
	simFocusGrid()
}

function iykykRestart() {
	if (iykyk.restarting) return
	iykyk.restarting = true
	if (iykyk.restartError) iykyk.restartError.hidden = true
	var body = new URLSearchParams()
	body.set('id', iykykField('id'))
	body.set('actid', iykykField('actid'))
	fetch(sim.root.getAttribute('data-startover') || 'startover.cfm', { method: 'post', body: body }).then(function (response) {
		if (!response.ok) throw new Error('HTTP ' + response.status)
		return response.text()
	}).then(function (text) {
		if (String(text).trim() !== '0') throw new Error('Unexpected response')
		iykyk.restarting = false
		iykyk.restartBack.hidden = true
		iykykRestartSheet()
	}).catch(function () {
		iykyk.restarting = false
		if (!iykyk.restartError) return
		iykyk.restartError.hidden = false
	})
}

function iykykBuildDialog(className, title, titleId) {
	var back = iykykEl('div', 'iykyk-back ' + className, document.body)
	back.hidden = true
	back.addEventListener('mousedown', function (event) {
		if (event.target !== back) return
		if (className === 'iykyk-restart-back') iykykCancelRestart()
		else iykykClose()
	})
	var dialog = iykykEl('div', 'iykyk-dialog', back)
	dialog.setAttribute('role', 'dialog')
	dialog.setAttribute('aria-modal', 'true')
	dialog.setAttribute('aria-labelledby', titleId)
	dialog.tabIndex = -1
	var head = iykykEl('div', 'iykyk-head', dialog)
	iykykEl('h2', 'iykyk-title', head, title).id = titleId
	var close = iykykEl('button', 'iykyk-close', head)
	close.type = 'button'
	close.setAttribute('aria-label', 'Close')
	close.title = 'Close'
	iykykIcon('x-lg', close)
	close.addEventListener('click', className === 'iykyk-restart-back' ? iykykCancelRestart : iykykClose)
	return { back: back, dialog: dialog }
}

function iykykBuild() {
	if (!sim.root || sim.root.getAttribute('data-mode') !== 'check') return
	iykyk.steps = simReadJSON(sim.root.getAttribute('data-steps'), [])
	if (!iykyk.steps.length) return
	for (var s = 0; s < iykyk.steps.length; s++) {
		iykyk.steps[s].credited = !!+iykyk.steps[s].done
	}

	var bar = document.getElementById('iykykBar')
	var navForm = document.querySelector('nav.navbar form')
	var profile = navForm && navForm.querySelector('.navbar-nav.ms-auto')
	if (navForm && profile) navForm.insertBefore(bar, profile)
	iykyk.opener = iykykEl('button', 'btn-solid theme-primary btn-styled', bar)
	iykyk.opener.type = 'button'
	iykykIcon('check2-square', iykyk.opener)
	iykykEl('span', '', iykyk.opener, 'Save')
	iykyk.opener.addEventListener('click', iykykShow)

	iykyk.restartBtn = iykykEl('button', 'btn-outline theme-primary btn-styled', bar)
	iykyk.restartBtn.type = 'button'
	iykykIcon('arrow-counterclockwise', iykyk.restartBtn)
	iykykEl('span', '', iykyk.restartBtn, 'Start over')
	iykyk.restartBtn.addEventListener('click', iykykAskRestart)

	var checkUi = iykykBuildDialog('', 'Save', 'iykykTitle')
	iykyk.back = checkUi.back
	iykyk.dialog = checkUi.dialog
	var body = iykykEl('div', 'iykyk-body', iykyk.dialog)
	iykyk.summary = iykykEl('p', 'iykyk-summary', body)
	iykyk.list = iykykEl('ul', 'iykyk-list', body)
	iykyk.error = iykykEl('div', 'iykyk-error', body)
	iykyk.error.hidden = true

	var restartUi = iykykBuildDialog('iykyk-restart-back', 'Start over', 'iykykRestartTitle')
	iykyk.restartBack = restartUi.back
	iykyk.restartDialog = restartUi.dialog
	var restartBody = iykykEl('div', 'iykyk-body', iykyk.restartDialog)
	iykykEl('p', 'iykyk-summary', restartBody, 'This puts the original batting stats back on the sheet and clears your saved progress for this activity.')
	var restartActions = iykykEl('div', 'iykyk-restart-actions', restartBody)
	var yes = iykykEl('button', 'btn-solid theme-primary btn-styled iykyk-restart-yes', restartActions, 'Yes, start over')
	yes.type = 'button'
	yes.addEventListener('click', iykykRestart)
	var cancel = iykykEl('button', 'btn-outline theme-primary btn-styled', restartActions, 'Cancel')
	cancel.type = 'button'
	cancel.addEventListener('click', iykykCancelRestart)
	iykyk.restartError = iykykEl('div', 'iykyk-error', restartBody, 'This activity could not be started over. Try again.')
	iykyk.restartError.hidden = true

	document.addEventListener('keydown', function (event) {
		if (event.key !== 'Escape') return
		if (iykyk.restartBack && !iykyk.restartBack.hidden) {
			event.preventDefault()
			iykykCancelRestart()
		} else if (iykyk.back && !iykyk.back.hidden) {
			event.preventDefault()
			iykykClose()
		}
	})
}

iykykBuild()
