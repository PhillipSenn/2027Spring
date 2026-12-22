const UNDERSCORE_WEIGHT = 1.6 // An underscore takes this many times as long to type as a letter
const SPEED_KEY = 'quickCheckSpeed'

// Milliseconds between letters, set with the #speed spin box and remembered for the next question
const speedBox = document.getElementById('speed')
const speedSteps = speedBox ? speedBox.dataset.steps.split(',').map(Number) : [45]
let speedIndex = speedSteps.indexOf(45)
if (speedBox) {
	try {
		const saved = speedSteps.indexOf(Number(localStorage.getItem(SPEED_KEY)))
		if (localStorage.getItem(SPEED_KEY) !== null && saved >= 0) {
			speedIndex = saved
		}
	} catch (e) {
		// Storage blocked: the speed just isn't remembered
	}
	showSpeed()
	speedBox.closest('.speed').querySelector('.speed-up').addEventListener('click', function () {
		stepSpeed(1)
	})
	speedBox.closest('.speed').querySelector('.speed-down').addEventListener('click', function () {
		stepSpeed(-1)
	})
	speedBox.addEventListener('keydown', function (e) {
		const keys = { ArrowUp: 1, ArrowRight: 1, PageUp: 1, ArrowDown: -1, ArrowLeft: -1, PageDown: -1 }
		if (e.key in keys) {
			e.preventDefault()
			stepSpeed(keys[e.key])
		} else if (e.key === 'Home' || e.key === 'End') {
			e.preventDefault()
			stepSpeed(e.key === 'Home' ? -speedSteps.length : speedSteps.length)
		}
	})
	speedBox.addEventListener('wheel', function (e) {
		e.preventDefault()
		stepSpeed(e.deltaY < 0 ? 1 : -1)
	}, { passive: false })
}
function stepSpeed(by) {
	const next = Math.max(0, Math.min(speedSteps.length - 1, speedIndex + by))
	if (next === speedIndex) {
		return
	}
	speedIndex = next
	showSpeed()
	speedBox.classList.remove('bump')
	void speedBox.offsetWidth // Restart the bump animation
	speedBox.classList.add('bump')
	try {
		localStorage.setItem(SPEED_KEY, getSpeed())
	} catch (e) {
		// Ignore
	}
}
function showSpeed() {
	const ms = getSpeed()
	speedBox.textContent = ms ? ms + ' ms' : 'Instant'
	speedBox.setAttribute('aria-valuenow', ms)
	speedBox.setAttribute('aria-valuetext', ms ? ms + ' milliseconds between letters' : 'Instant')
	const speed = speedBox.closest('.speed')
	speed.querySelector('.speed-up').disabled = speedIndex === speedSteps.length - 1
	speed.querySelector('.speed-down').disabled = speedIndex === 0
}
function getSpeed() {
	return speedSteps[speedIndex]
}

document.querySelectorAll('.card-text.typing').forEach(typeOut)

// Type the question one character at a time. The underscores of a blank within the question are typed
// just like letters; answers in their own paragraph fade in once the question is finished.
function typeOut(p) {
	const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, {
		acceptNode: function (node) {
			return node.parentElement.closest('.answer') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
		}
	})
	const parts = []
	let total = 0
	while (walker.nextNode()) {
		const inBlank = !!walker.currentNode.parentElement.closest('.blank')
		parts.push({ node: walker.currentNode, text: walker.currentNode.nodeValue, weight: inBlank ? UNDERSCORE_WEIGHT : 1 })
		total += walker.currentNode.nodeValue.length * (inBlank ? UNDERSCORE_WEIGHT : 1)
	}
	const answerBlanks = Array.from(p.querySelectorAll('.answer .blank'))
	p.classList.remove('typing')
	if (!total || matchMedia('(prefers-reduced-motion: reduce)').matches) {
		return
	}
	p.classList.add('busy') // Blanks can't be clicked until the typing is done
	answerBlanks.forEach(function (blank) {
		blank.classList.add('pending')
	})
	parts.forEach(function (part) {
		part.node.nodeValue = ''
	})
	let partIndex = 0
	let charIndex = 0
	function typeNext() {
		const part = parts[partIndex]
		const delay = getSpeed() // Read each time so a change in the select applies right away
		if (!delay) {
			// Instant: show everything that is left
			for (let i = partIndex; i < parts.length; i++) {
				parts[i].node.nodeValue = parts[i].text
			}
			partIndex = parts.length
			charIndex = 0
			finish()
			return
		}
		charIndex++
		part.node.nodeValue = part.text.slice(0, charIndex)
		const wait = delay * part.weight // Each underscore takes longer than a letter
		if (charIndex >= part.text.length) {
			partIndex++
			charIndex = 0
		}
		if (partIndex >= parts.length) {
			setTimeout(finish, wait)
			return
		}
		setTimeout(typeNext, wait)
	}
	function finish() {
		p.classList.remove('busy')
		answerBlanks.forEach(function (blank) {
			blank.classList.remove('pending')
		})
	}
	setTimeout(typeNext, getSpeed())
}

document.querySelectorAll('.blank').forEach(function (blank) {
	blank.addEventListener('click', function (e) {
		if (blank.closest('.busy')) {
			return
		}
		reveal(blank, clickedIndex(blank, e))
	})
	blank.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault()
			if (blank.closest('.busy')) {
				return
			}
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
