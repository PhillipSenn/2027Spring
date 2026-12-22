// header6.cfm renders the bar at 0% when request.progress.anim is set; grow it to the grade
document.querySelectorAll('.progress-bar[aria-valuenow]').forEach(function (bar) {
	requestAnimationFrame(function () {
		requestAnimationFrame(function () {
			bar.style.width = Math.min(100, bar.getAttribute('aria-valuenow')) + '%'
		})
	})
})

document.querySelectorAll('.blank').forEach(function (blank) {
	blank.addEventListener('click', function (e) {
		reveal(blank, clickedIndex(blank, e))
	})
	blank.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault()
			reveal(blank)
		}
	})
})

// Which underscore was clicked; there is one underscore per character of the answer
function clickedIndex(blank, e) {
	const node = blank.firstChild
	if (!node || node.nodeType !== Node.TEXT_NODE) {
		return
	}
	const range = document.createRange()
	let closest
	let closestDistance = Infinity
	for (let i = 0; i < node.length; i++) {
		range.setStart(node, i)
		range.setEnd(node, i + 1)
		const rect = range.getBoundingClientRect()
		if (e.clientY < rect.top || e.clientY > rect.bottom) {
			continue
		}
		if (e.clientX >= rect.left && e.clientX <= rect.right) {
			return i
		}
		const distance = Math.min(Math.abs(e.clientX - rect.left), Math.abs(e.clientX - rect.right))
		if (distance < closestDistance) {
			closest = i
			closestDistance = distance
		}
	}
	return closest
}

function reveal(blank, index) {
	if (blank.classList.contains('revealed')) {
		blank.querySelector('input')?.focus()
		return
	}
	const answer = blank.dataset.answer
	// Any character except a space can be the missing one, punctuation included ("&", "-", "/")
	const letters = []
	const alnum = []
	for (let i = 0; i < answer.length; i++) {
		if (/\S/.test(answer[i])) {
			letters.push(i)
			if (/[a-z0-9]/i.test(answer[i])) {
				alnum.push(i)
			}
		}
	}
	blank.classList.add('revealed')
	blank.removeAttribute('role')
	blank.removeAttribute('tabindex')
	if (!letters.length) {
		blank.textContent = answer
		blank.classList.add('correct')
		checkDone()
		return
	}
	let missing
	if (index === undefined) {
		// From the keyboard there is no click position, so prefer a letter over punctuation
		const pool = alnum.length ? alnum : letters
		missing = pool[Math.floor(Math.random() * pool.length)]
	} else {
		// A click on a space falls to the nearest character
		missing = letters.reduce(function (best, i) {
			return Math.abs(i - index) < Math.abs(best - index) ? i : best
		})
	}
	const input = document.createElement('input')
	input.maxLength = 1
	input.autocomplete = 'off'
	input.spellcheck = false
	input.setAttribute('aria-label', 'Missing letter')
	blank.textContent = ''
	blank.append(answer.slice(0, missing), input, answer.slice(missing + 1))
	input.addEventListener('input', function () {
		if (!input.value) {
			return
		}
		input.value = input.value.slice(-1)
		if (input.value.toLowerCase() === answer[missing].toLowerCase()) {
			input.replaceWith(answer[missing])
			blank.classList.add('correct')
			checkDone()
		} else {
			// Clear the wrong letter and keep waiting. The empty box's red underline is the red underscore.
			// A letter of the alphabet gets no hint; a digit or punctuation mark shows the correct character.
			input.classList.add('wrong')
			input.placeholder = /[a-z]/i.test(answer[missing]) ? '' : answer[missing]
			input.value = ''
		}
	})
	input.focus()
}

function checkDone() {
	if (!document.querySelector('.blank:not(.correct)')) {
		document.querySelector('.card-footer-slide')?.classList.add('open')
		document.getElementById('save')?.focus()
	}
}
