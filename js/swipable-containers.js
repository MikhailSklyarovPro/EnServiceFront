// Горизонтальный drag-scroll для всех
document.addEventListener('DOMContentLoaded', function () {
	const containers = document.querySelectorAll('.swipable-container')
	if (!containers.length) return

	// Для Chrome/Safari — скрытие скроллбара глобально (один раз)
	const style = document.createElement('style')
	style.innerHTML = `
        .custom-horizontal-scroll::-webkit-scrollbar {
            display: none;
        }
    `
	document.head.appendChild(style)

	containers.forEach(container => {
		let isDown = false
		let startX
		let scrollLeft

		container.style.overflowX = 'auto'
		container.style.scrollbarWidth = 'none' // Firefox
		container.style.msOverflowStyle = 'none' // IE 10+
		container.style.overflowY = 'hidden'
		container.style.scrollBehavior = 'smooth'
		container.style.setProperty('scrollbar-width', 'none')
		container.style.setProperty('-ms-overflow-style', 'none')
		container.classList.add('custom-horizontal-scroll')

		// Получаем кнопки навигации
		const contentElement = container.closest('.swipable-wrapper')
		const prevBtn = contentElement.querySelector('.swipable-btn--prev')
		const nextBtn = contentElement.querySelector('.swipable-btn--next')

		// Функция для обновления состояния кнопок
		function updateNavButtons() {
			if (!prevBtn || !nextBtn) return

			const scrollLeft = container.scrollLeft
			const maxScrollLeft = container.scrollWidth - container.clientWidth

			// Проверяем, находимся ли в начале
			if (scrollLeft <= 1) {
				prevBtn.classList.add('swipable-btn--disabled')
			} else {
				prevBtn.classList.remove('swipable-btn--disabled')
			}

			// Проверяем, находимся ли в конце
			if (scrollLeft >= maxScrollLeft - 1) {
				nextBtn.classList.add('swipable-btn--disabled')
			} else {
				nextBtn.classList.remove('swipable-btn--disabled')
			}
		}

		// Функция для получения ширины карточки с учетом gap
		function getCardWidth() {
			const card = container.querySelector('.swipable-item')
			if (!card) return 0

			const cardStyle = getComputedStyle(card)
			const gap = parseInt(getComputedStyle(container).gap) || 0
			return card.offsetWidth + gap
		}

		// Функция для прокрутки к следующей/предыдущей карточке
		function scrollToNextCard(direction) {
			// Проверяем, не отключена ли кнопка
			if (direction === 'prev' && prevBtn.classList.contains('swipable-btn--disabled')) return
			if (direction === 'next' && nextBtn.classList.contains('swipable-btn--disabled')) return

			const cardWidth = getCardWidth()
			if (cardWidth === 0) return

			const scrollAmount = direction === 'next' ? cardWidth : -cardWidth
			container.scrollBy({
				left: scrollAmount,
				behavior: 'smooth',
			})
		}

		// Обработчики для кнопок навигации
		if (prevBtn) {
			prevBtn.addEventListener('click', () => {
				scrollToNextCard('prev')
			})
		}

		if (nextBtn) {
			nextBtn.addEventListener('click', () => {
				scrollToNextCard('next')
			})
		}

		// Обработчик события скролла для обновления кнопок
		container.addEventListener('scroll', updateNavButtons)

		// Инициализируем состояние кнопок при загрузке
		setTimeout(updateNavButtons, 100) // Небольшая задержка для корректного расчета размеров

		// Также обновляем при изменении размера окна
		window.addEventListener('resize', updateNavButtons)

		// Оригинальные обработчики для drag-scroll
		container.addEventListener('mousedown', e => {
			isDown = true
			container.classList.add('active')
			startX = e.pageX - container.offsetLeft
			scrollLeft = container.scrollLeft
			e.preventDefault()
		})

		container.addEventListener('mouseleave', () => {
			isDown = false
			container.classList.remove('active')
		})

		container.addEventListener('mouseup', () => {
			isDown = false
			container.classList.remove('active')
		})

		container.addEventListener('mousemove', e => {
			if (!isDown) return
			e.preventDefault()
			const x = e.pageX - container.offsetLeft
			const walk = x - startX
			container.scrollLeft = scrollLeft - walk
		})

		// Touch events для мобильных
		container.addEventListener('touchstart', e => {
			isDown = true
			startX = e.touches[0].pageX - container.offsetLeft
			scrollLeft = container.scrollLeft
		})
		container.addEventListener('touchend', () => {
			isDown = false
		})
		container.addEventListener('touchmove', e => {
			if (!isDown) return
			const x = e.touches[0].pageX - container.offsetLeft
			const walk = x - startX
			container.scrollLeft = scrollLeft - walk
		})
	})
})
