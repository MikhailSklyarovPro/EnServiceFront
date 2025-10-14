function copyText(element) {
	navigator.clipboard
		.writeText(element.textContent)
		.then(() => {
			showNotification()
		})
		.catch(err => {
			console.error('Ошибка при копировании: ', err)
		})
}

// Делаем функцию глобальной для использования в onclick
window.copyText = copyText
