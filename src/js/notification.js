let notificationTimeout = null

function showNotification() {
	const notification = document.getElementById('notification')

	// Сбрасываем предыдущий таймер, если он есть
	if (notificationTimeout) {
		clearTimeout(notificationTimeout)
		notificationTimeout = null
	}

	// Сбрасываем прозрачность и показываем уведомление
	notification.style.opacity = '0'

	// Даём время на сброс прозрачности перед показом
	setTimeout(() => {
		notification.style.opacity = '1'

		// Устанавливаем новый таймер для скрытия
		notificationTimeout = setTimeout(() => {
			notification.style.opacity = '0'
			notificationTimeout = null
		}, 1000)
	}, 10)
}

// Делаем функцию глобальной для использования в copy-text.js
window.showNotification = showNotification
