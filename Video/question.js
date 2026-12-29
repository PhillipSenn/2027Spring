var saveBtn = document.getElementById("saveBtn")
var answers = document.querySelectorAll('.video-question input[name="ansid"]')

function isCorrect(input) {
	return input.getAttribute("data-correct") === "1"
}

function allCorrectChosen() {
	var correctCount = 0
	var i = 0
	for (i = 0; i < answers.length; i++) {
		if (isCorrect(answers[i])) {
			correctCount++
			if (!answers[i].checked) {
				return false
			}
		} else if (answers[i].checked) {
			return false
		}
	}
	return correctCount > 0
}

function syncSave() {
	var ready = allCorrectChosen()
	saveBtn.disabled = !ready
	saveBtn.classList.toggle("btn-outline", !ready)
	saveBtn.classList.toggle("btn-solid", ready)
	answers.forEach(function (input) {
		var card = input.closest(".form-field-card")
		input.classList.remove("theme-danger", "theme-success")
		card.classList.remove("text-danger", "text-success")
		if (!input.checked) {
			return
		}
		if (isCorrect(input)) {
			card.classList.add("text-success")
			input.classList.add("theme-success")
		} else {
			card.classList.add("text-danger")
			input.classList.add("theme-danger")
		}
	})
}

answers.forEach(function (input) {
	input.addEventListener("change", syncSave)
})
syncSave()
