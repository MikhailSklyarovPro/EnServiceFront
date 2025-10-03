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
	function isElementInViewport(el) {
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

		if (isElementInViewport(container) && !animationStarted) {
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

//Анимация наплыва карточек при скролле

//Анимация плавного заполнения текстом при скролле
