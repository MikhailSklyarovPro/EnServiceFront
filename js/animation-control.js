//Анимация плавного появления
document.addEventListener('DOMContentLoaded', function () {
	// Получаем все элементы с классом fade-in
	const fadeElements = document.querySelectorAll('.fade-in')

	// Создаем наблюдатель
	const observer = new IntersectionObserver(
		entries => {
			entries.forEach(entry => {
				// Если элемент в зоне видимости
				if (entry.isIntersecting) {
					// Добавляем класс visible для запуска анимации
					entry.target.classList.add('visible-animation')
					// Прекращаем наблюдение после первого срабатывания
					observer.unobserve(entry.target)
				}
			})
		},
		{
			threshold: 0.01, // Срабатывает когда 10% элемента видно
		}
	)

	// Начинаем наблюдение для каждого элемента
	fadeElements.forEach(element => {
		observer.observe(element)
	})
})

//Анимация набора чисел от 0 до целевого значения
document.addEventListener('DOMContentLoaded', function () {
	// Целевые значения для анимации
	const targetValues = [12, 16, 10, 165]
	const elements = document.querySelectorAll('.we-in-numbers h2')
	let animationStarted = false

	// Функция для проверки видимости элемента
	function isElementInViewportDigit(el) {
		const rect = el.getBoundingClientRect()
		return rect.top >= 0 && rect.left >= 0 && rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) && rect.right <= (window.innerWidth || document.documentElement.clientWidth)
	}

	// Функция анимации числа с замедлением
	function animateNumber(element, targetValue, index) {
		let currentValue = 0
		const duration = 2000 + targetValue * 10 // Базовое время + зависимость от числа

		// Функция для расчета скорости (замедление к концу)
		function easeOutQuart(t) {
			return 1 - Math.pow(1 - t, 4)
		}

		const startTime = Date.now()

		function updateNumber() {
			const elapsedTime = Date.now() - startTime
			const progress = Math.min(elapsedTime / duration, 1)

			// Применяем функцию замедления
			const easedProgress = easeOutQuart(progress)

			currentValue = Math.floor(easedProgress * targetValue)
			element.textContent = currentValue

			if (progress < 1) {
				requestAnimationFrame(updateNumber)
			} else {
				element.textContent = targetValue
			}
		}

		// Запускаем анимацию с небольшой задержкой между элементами
		setTimeout(updateNumber, index * 200)
	}

	// Функция для проверки и запуска анимации
	function checkAndStartAnimation() {
		const container = document.querySelector('.we-in-numbers')

		if (isElementInViewportDigit(container) && !animationStarted) {
			animationStarted = true

			// Запускаем анимацию для каждого числа
			elements.forEach((element, index) => {
				animateNumber(element, targetValues[index], index)
			})

			// Удаляем обработчик события после запуска анимации
			window.removeEventListener('scroll', checkAndStartAnimation)
		}
	}

	// Добавляем обработчик события прокрутки
	window.addEventListener('scroll', checkAndStartAnimation)

	// Проверяем при загрузке страницы (если элемент уже в области видимости)
	checkAndStartAnimation()
})

//Анимация появления аватарок
document.addEventListener('DOMContentLoaded', function () {
	const specialistsElement = document.querySelector('.specialists')
	const avatars = document.querySelectorAll('.wrapper-specialists__avatars img')

	let animationTriggered = false

	// Функция для расчета задержек анимации
	function setupAvatarAnimations() {
		const avatarsCount = avatars.length

		// Устанавливаем задержки для каждого аватара с шагом 0.1 секунды
		avatars.forEach((avatar, index) => {
			const delay = 0.1 * index
			avatar.style.transitionDelay = `${delay}s`
		})
	}

	// Функция для запуска анимации
	function startAnimation() {
		if (animationTriggered) return

		// Сначала делаем блок видимым
		specialistsElement.classList.add('visible')

		specialistsElement.classList.add('animate')
		animationTriggered = true
	}

	// Настройка Intersection Observer для отслеживания 10% видимости
	const observer = new IntersectionObserver(
		entries => {
			entries.forEach(entry => {
				if (entry.isIntersecting && !animationTriggered) {
					// Запускаем анимацию, когда видно 10% элемента
					const intersectionRatio = entry.intersectionRatio
					if (intersectionRatio >= 0.1) {
						startAnimation()
						observer.unobserve(entry.target)
					}
				}
			})
		},
		{
			threshold: [0.9], // Срабатывает, когда 10% элемента видно
		}
	)

	// Инициализация
	setupAvatarAnimations()
	observer.observe(specialistsElement)
})

//Анимация плавного заполнения текстом при скролле
document.addEventListener('DOMContentLoaded', function () {
	const missionHeading = document.querySelector('.mission h3')
	const missionSpans = document.querySelectorAll('.mission span')

	let indexLastFillWord = 0
	let isScrollDownLocked = false
	let isScrollUpLocked = false
	let isMissionCentered = false

	// Устанавливаем начальное состояние
	missionSpans.forEach((span, index) => {
		span.style.opacity = index === 0 ? '1' : '0.6'
	})

	// Функция для проверки, находится ли h3 строго по центру
	function isHeadingCentered() {
		if (!missionHeading) return false

		const rect = missionHeading.getBoundingClientRect()
		const windowHeight = window.innerHeight
		const windowWidth = window.innerWidth

		const elementCenterY = rect.top + rect.height / 2
		const elementCenterX = rect.left + rect.width / 2
		const windowCenterY = windowHeight / 2
		const windowCenterX = windowWidth / 2

		const isCenteredY = Math.abs(elementCenterY - windowCenterY) < 50
		const isCenteredX = Math.abs(elementCenterX - windowCenterX) < 50

		return isCenteredY && isCenteredX
	}

	// Функция для обновления блокировок на основе прозрачности слов
	function updateScrollLocks() {
		// Проверяем условие 1: все слова = 1
		const allWordsFilled = indexLastFillWord === missionSpans.length - 1

		// Проверяем условие 2: только первое слово = 1, остальные = 0.6
		let onlyFirstWordFilled = true
		for (let i = 1; i < missionSpans.length; i++) {
			if (parseFloat(missionSpans[i].style.opacity) !== 0.6) {
				onlyFirstWordFilled = false
				break
			}
		}
		// Также проверяем что первое слово = 1
		onlyFirstWordFilled = onlyFirstWordFilled && parseFloat(missionSpans[0].style.opacity) === 1

		if (allWordsFilled) {
			// 1) Все слова = 1 - можно скроллить вниз, нельзя вверх
			isScrollDownLocked = false
			isScrollUpLocked = true
			console.log('🔓 Скролл вниз разблокирован, скролл вверх заблокирован (все слова заполнены)')
		} else if (onlyFirstWordFilled) {
			// 2) Только первое слово = 1 - нельзя скроллить вниз, можно вверх
			isScrollDownLocked = true
			isScrollUpLocked = false
			console.log('🔓 Скролл вверх разблокирован, скролл вниз заблокирован (только первое слово заполнено)')
		} else {
			// 3) Любое другое состояние - нельзя скроллить ни вниз ни вверх
			isScrollDownLocked = true
			isScrollUpLocked = true
			console.log('🔒 Оба направления заблокированы (промежуточное состояние)')
		}
	}

	// Функция для проверки положения и блокировки скролла
	function checkHeadingPosition() {
		const centered = isHeadingCentered()

		if (centered && !isMissionCentered) {
			// h3 стал по центру - включаем блокировки на основе текущего состояния слов
			isMissionCentered = true
			updateScrollLocks()
			console.log('🎯 h3 по центру - активируем блокировки скролла')
		} else if (!centered && isMissionCentered) {
			// h3 ушел из центра - отключаем все блокировки
			isMissionCentered = false
			isScrollDownLocked = false
			isScrollUpLocked = false
			console.log('🔓 h3 не по центру - отключаем все блокировки скролла')
		}
	}

	// Главный обработчик скролла
	function handleWheel(e) {
		// Если блок не по центру - пропускаем событие
		if (!isMissionCentered) return

		const delta = e.deltaY

		// Проверяем блокировки перед обработкой
		if ((delta > 0 && isScrollDownLocked) || (delta < 0 && isScrollUpLocked)) {
			// Блокируем скролл страницы только если направление заблокировано
			e.preventDefault()
			e.stopPropagation()

			if (delta > 0) {
				console.log('⬇️ Скролл вниз перехвачен')
				if (indexLastFillWord < missionSpans.length - 1) {
					indexLastFillWord++
					missionSpans[indexLastFillWord].style.opacity = '1'
					console.log(`✅ Слово ${indexLastFillWord + 1} стало непрозрачным`)

					// Обновляем блокировки после изменения прозрачности
					updateScrollLocks()
				}
			} else if (delta < 0) {
				console.log('⬆️ Скролл вверх перехвачен')
				if (indexLastFillWord > 0) {
					missionSpans[indexLastFillWord].style.opacity = '0.6'
					console.log(`❌ Слово ${indexLastFillWord + 1} стало прозрачным`)
					indexLastFillWord--

					// Обновляем блокировки после изменения прозрачности
					updateScrollLocks()
				}
			}
		} else {
			// Если скролл не заблокирован - позволяем прокрутку страницы
			// и автоматически деактивируем миссию при прокрутке
			isMissionCentered = false
			isScrollDownLocked = false
			isScrollUpLocked = false
			console.log('🔄 Разрешена прокрутка страницы - деактивируем миссию')
		}
	}

	// Обработчик скролла для проверки положения
	function handleScroll() {
		checkHeadingPosition()
	}

	// Добавляем обработчики
	window.addEventListener('wheel', handleWheel, { passive: false })
	window.addEventListener('scroll', handleScroll, { passive: true })

	// Постоянный контроль положения
	setInterval(checkHeadingPosition, 100)

	console.log('🚀 Система блокировки скролла активирована')
	console.log(`📝 Всего слов: ${missionSpans.length}`)
})
