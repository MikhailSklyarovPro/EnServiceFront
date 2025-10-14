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

	// Функция анимации числа с простой логикой
	function animateNumber(element, targetValue, index) {
		let currentValue = 0

		// Базовая длительность анимации
		const baseDuration = 3000

		// Скорость зависит от величины числа: число 12 = скорость 1, число 165 = скорость 10
		// Создаем линейную зависимость между 12 и 165
		// Формула: speed = 1 + (targetValue - 12) * (10 - 1) / (165 - 12)
		const minValue = 12
		const maxValue = 165
		const minSpeed = 1.8
		const maxSpeed = 1.6

		let speedMultiplier
		if (targetValue <= minValue) {
			speedMultiplier = minSpeed
		} else if (targetValue >= maxValue) {
			speedMultiplier = maxSpeed
		} else {
			// Линейная интерполяция между 12 и 165
			speedMultiplier = minSpeed + ((targetValue - minValue) * (maxSpeed - minSpeed)) / (maxValue - minValue)
		}

		const duration = baseDuration / speedMultiplier

		const startTime = Date.now()

		function updateNumber() {
			const elapsedTime = Date.now() - startTime
			const progress = Math.min(elapsedTime / duration, 1)

			// Применяем замедление к концу для всех чисел одинаково
			// Используем более мягкую ease-out функцию
			const easedProgress = 1 - Math.pow(1 - progress, 2) // quadratic ease-out

			// Простое линейное увеличение от 0 до targetValue
			currentValue = Math.floor(easedProgress * targetValue)

			// Ограничиваем максимальное значение
			currentValue = Math.min(currentValue, targetValue)

			element.textContent = currentValue

			// Продолжаем анимацию только если не достигли целевого значения
			if (currentValue < targetValue) {
				requestAnimationFrame(updateNumber)
			}
		}

		updateNumber()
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
	// Переменная для времени задержки между словами
	const DELAY_BETWEEN_WORDS = 86
	// Находим элемент h3 с классом fade-in
	const missionText = document.querySelector('.mission h3.fade-in')

	// Получаем все span элементы внутри h3
	const words = missionText.querySelectorAll('span')

	// Флаг, чтобы отслеживать, была ли уже запущена анимация
	let animationStarted = false

	// Функция для запуска анимации
	function startAnimation() {
		if (animationStarted) return
		animationStarted = true

		// Запускаем анимацию для каждого слова с задержкой
		words.forEach((word, index) => {
			setTimeout(() => {
				word.style.opacity = '1'
			}, index * DELAY_BETWEEN_WORDS)
		})
	}

	// Создаем Intersection Observer для отслеживания появления элемента в области видимости
	const observer = new IntersectionObserver(
		entries => {
			entries.forEach(entry => {
				// Если элемент находится в области видимости
				if (entry.isIntersecting && !animationStarted) {
					startAnimation()
					// Отключаем наблюдение после запуска анимации
					observer.unobserve(missionText)
				}
			})
		},
		{
			// Настройки: запускаем анимацию, когда элемент находится в центре viewport
			// с погрешностью +-70px для избежания проскальзывания
			rootMargin: '0px 0px -70px 0px',
			threshold: 0.5,
		}
	)

	// Начинаем наблюдение за элементом
	observer.observe(missionText)
})

//Анимация стрелок в секции service-areas
document.addEventListener('DOMContentLoaded', function () {
	// Находим контейнеры со стрелками
	const fixedCard = document.querySelector('.service-areas__card--fixed')
	const swipableCard = document.querySelector('.service-areas__card--swipable')
	const fixedArrow = document.querySelector('.arrow__animate--fixed')
	const swipableArrow = document.querySelector('.arrow__animate--swipable')

	// Флаги для отслеживания запуска анимаций
	let fixedAnimationStarted = false
	let swipableAnimationStarted = false

	// Функция для запуска анимации стрелки
	function startArrowAnimation(arrowElement, isFixed) {
		if (isFixed && fixedAnimationStarted) return
		if (!isFixed && swipableAnimationStarted) return

		console.log(`Starting ${isFixed ? 'fixed' : 'swipable'} arrow animation`)

		// Запускаем анимацию через добавление класса
		arrowElement.style.animationPlayState = 'running'

		if (isFixed) {
			fixedAnimationStarted = true
		} else {
			swipableAnimationStarted = true
		}
	}

	// Функция для остановки анимации стрелки
	function pauseArrowAnimation(arrowElement, isFixed) {
		console.log(`Pausing ${isFixed ? 'fixed' : 'swipable'} arrow animation`)
		arrowElement.style.animationPlayState = 'paused'
	}

	// Настройка Intersection Observer для fixed стрелки
	if (fixedCard && fixedArrow) {
		const fixedObserver = new IntersectionObserver(
			entries => {
				entries.forEach(entry => {
					if (entry.isIntersecting) {
						// Запускаем анимацию когда карточка видна
						startArrowAnimation(fixedArrow, true)
					} else {
						// Если карточка не видна, останавливаем анимацию
						pauseArrowAnimation(fixedArrow, true)
					}
				})
			},
			{
				threshold: 0.5, // Срабатывает когда 50% элемента видно
			}
		)

		fixedObserver.observe(fixedCard)
	}

	// Настройка Intersection Observer для swipable стрелки
	if (swipableCard && swipableArrow) {
		const swipableObserver = new IntersectionObserver(
			entries => {
				entries.forEach(entry => {
					if (entry.isIntersecting) {
						// Запускаем анимацию когда карточка видна
						startArrowAnimation(swipableArrow, false)
					} else {
						// Если карточка не видна, останавливаем анимацию
						pauseArrowAnimation(swipableArrow, false)
					}
				})
			},
			{
				threshold: 0.5, // Срабатывает когда 50% элемента видно
			}
		)

		swipableObserver.observe(swipableCard)
	}
})
