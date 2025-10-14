// Универсальный горизонтальный слайдер с бесконечной прокруткой
document.addEventListener('DOMContentLoaded', function () {
	const containers = document.querySelectorAll('.swipable-container')
	if (!containers.length) return

	// Скрытие скроллбара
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
		let isAnimating = false

		// Проверяем режим бесконечной прокрутки
		const wrapper = container.closest('.swipable-wrapper')
		const isInfinite = wrapper && wrapper.hasAttribute('data-infinite-scroll')

		// Настройка стилей контейнера
		container.style.overflowX = 'auto'
		container.style.scrollbarWidth = 'none'
		container.style.msOverflowStyle = 'none'
		container.style.overflowY = 'hidden'
		container.style.scrollBehavior = 'smooth'
		container.classList.add('custom-horizontal-scroll')

		// Получаем кнопки навигации
		const prevBtn = wrapper ? wrapper.querySelector('.swipable-btn--prev') : null
		const nextBtn = wrapper ? wrapper.querySelector('.swipable-btn--next') : null

		// Функция для получения точных размеров карточки с учетом gap
		function getCardScrollAmount() {
			const firstCard = container.querySelector('.swipable-item')
			if (!firstCard) return container.clientWidth // fallback

			const cardRect = firstCard.getBoundingClientRect()
			const containerStyle = getComputedStyle(container)
			const gap = parseFloat(containerStyle.gap) || 0

			return cardRect.width + gap
		}

		// Функция для проверки границ
		function isAtStart() {
			return container.scrollLeft <= 1
		}

		function isAtEnd() {
			const maxScroll = container.scrollWidth - container.clientWidth
			return container.scrollLeft >= maxScroll - 1
		}

		// Функция для плавного скролла к позиции
		function smoothScrollTo(targetScroll, callback) {
			if (isAnimating) return
			isAnimating = true

			container.scrollTo({
				left: targetScroll,
				behavior: 'smooth',
			})

			setTimeout(() => {
				isAnimating = false
				if (callback) callback()
			}, 300)
		}

		// Функция прокрутки на определенное количество карточек
		function scrollCards(direction, cardCount = 1) {
			if (isAnimating) return

			const cardWidth = getCardScrollAmount()
			const currentScroll = container.scrollLeft
			const maxScroll = container.scrollWidth - container.clientWidth
			const scrollAmount = cardWidth * cardCount

			if (isInfinite) {
				// Бесконечный режим
				if (direction === 'next') {
					if (isAtEnd()) {
						// Достигли конца - переходим в начало
						smoothScrollTo(0)
					} else {
						// Прокрутка вперед
						const targetScroll = currentScroll + scrollAmount
						smoothScrollTo(Math.min(targetScroll, maxScroll))
					}
				} else {
					if (isAtStart()) {
						// Достигли начала - переходим в конец
						smoothScrollTo(maxScroll)
					} else {
						// Прокрутка назад
						const targetScroll = currentScroll - scrollAmount
						smoothScrollTo(Math.max(targetScroll, 0))
					}
				}
			} else {
				// Обычный режим
				if (direction === 'next') {
					const targetScroll = Math.min(currentScroll + scrollAmount, maxScroll)
					smoothScrollTo(targetScroll)
				} else {
					const targetScroll = Math.max(currentScroll - scrollAmount, 0)
					smoothScrollTo(targetScroll)
				}
			}
		}

		// Функция прокрутки на одну карточку (для кнопок)
		function scrollOneCard(direction) {
			scrollCards(direction, 1)
		}

		// Обработчики для кнопок
		if (prevBtn) {
			prevBtn.addEventListener('click', () => {
				scrollOneCard('prev')
			})
		}

		if (nextBtn) {
			nextBtn.addEventListener('click', () => {
				scrollOneCard('next')
			})
		}

		// Переменные для обработки свайпа
		let swipeStartX = 0
		let swipeStartScroll = 0
		let currentSwipeDistance = 0
		let swipeCardWidth = 0

		// Функция определения количества карточек для прокрутки based on силы свайпа
		function getCardsToScroll(swipeDistance, cardWidth) {
			const absDistance = Math.abs(swipeDistance)

			// Минимальное расстояние для свайпа (чтобы избежать случайных кликов)
			const minSwipeDistance = 30 // 30px минимальное расстояние

			// Если свайп слишком маленький, не прокручиваем
			if (absDistance < minSwipeDistance) {
				return 0 // Не прокручиваем
			}

			// Определяем сколько карточек прокрутить based on силы свайпа
			if (absDistance >= cardWidth * 2.5) {
				return 3 // Очень сильный свайп - 3 карточки
			} else if (absDistance >= cardWidth * 1.5) {
				return 2 // Сильный свайп - 2 карточки
			} else {
				return 1 // Обычный свайп - 1 карточка
			}
		}

		// Функция обработки завершения свайпа
		function handleSwipeEnd() {
			if (isAnimating) return

			const direction = currentSwipeDistance > 0 ? 'next' : 'prev'
			const cardsToScroll = getCardsToScroll(currentSwipeDistance, swipeCardWidth)

			// Если расстояние свайпа слишком маленькое, не выполняем прокрутку
			if (cardsToScroll === 0) {
				currentSwipeDistance = 0
				return
			}

			if (isInfinite) {
				// Бесконечный режим - особые правила для границ
				const currentScroll = container.scrollLeft
				const maxScroll = container.scrollWidth - container.clientWidth

				if (direction === 'next' && isAtEnd()) {
					// Свайп вправо у конца - переходим в начало
					smoothScrollTo(0)
				} else if (direction === 'prev' && isAtStart()) {
					// Свайп влево у начала - переходим в конец
					smoothScrollTo(maxScroll)
				} else {
					// Обычный свайп - прокручиваем на рассчитанное количество карточек
					scrollCards(direction, cardsToScroll)
				}
			} else {
				// Обычный режим - прокручиваем на рассчитанное количество карточек
				scrollCards(direction, cardsToScroll)
			}

			currentSwipeDistance = 0
		}

		// Обработчики мыши
		container.addEventListener('mousedown', e => {
			if (isAnimating) return
			isDown = true
			container.classList.add('active')
			startX = e.pageX
			scrollLeft = container.scrollLeft
			swipeStartX = e.pageX
			swipeStartScroll = container.scrollLeft
			swipeCardWidth = getCardScrollAmount() // Обновляем размер при каждом свайпе
			currentSwipeDistance = 0
			e.preventDefault()
		})

		container.addEventListener('mouseleave', () => {
			if (isDown) {
				handleSwipeEnd()
			}
			isDown = false
			container.classList.remove('active')
		})

		container.addEventListener('mouseup', e => {
			if (!isDown) return
			handleSwipeEnd()
			isDown = false
			container.classList.remove('active')
		})

		container.addEventListener('mousemove', e => {
			if (!isDown || isAnimating) return

			e.preventDefault()
			const x = e.pageX
			const walk = x - startX

			// Реальный drag-scroll (прокручиваем ровно на столько, на сколько переместили мышь)
			container.scrollLeft = scrollLeft - walk

			// Сохраняем общее расстояние свайпа для определения силы
			currentSwipeDistance = swipeStartX - x
		})

		// Обработчики для touch-устройств
		container.addEventListener('touchstart', e => {
			if (isAnimating) return
			isDown = true
			startX = e.touches[0].pageX
			scrollLeft = container.scrollLeft
			swipeStartX = e.touches[0].pageX
			swipeStartScroll = container.scrollLeft
			swipeCardWidth = getCardScrollAmount() // Обновляем размер при каждом свайпе
			currentSwipeDistance = 0
		})

		container.addEventListener('touchend', e => {
			if (!isDown) return
			handleSwipeEnd()
			isDown = false
		})

		container.addEventListener('touchmove', e => {
			if (!isDown || isAnimating) return

			const x = e.touches[0].pageX
			const walk = x - startX

			// Реальный drag-scroll
			container.scrollLeft = scrollLeft - walk

			// Сохраняем общее расстояние свайпа
			currentSwipeDistance = swipeStartX - x

			e.preventDefault()
		})

		// Блокировка выделения текста при drag
		container.addEventListener('dragstart', e => {
			e.preventDefault()
		})

		// Обновление при изменении размера окна
		window.addEventListener('resize', () => {
			swipeCardWidth = getCardScrollAmount()
		})
	})
})
