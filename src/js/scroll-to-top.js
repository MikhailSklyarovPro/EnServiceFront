document.addEventListener('DOMContentLoaded', function () {
	// Элементы DOM
	const scrollTopBtn = document.querySelector('.btn-scroll-top')
	const headerDesktop = document.querySelector('.header--desktop')
	const headerMobile = document.querySelector('.header--mobile')

	// Проверяем, что все необходимые элементы существуют
	if (!scrollTopBtn) {
		console.warn('Кнопка скролла вверх не найдена')
		return
	}

	// Функция для проверки видимости header'ов
	function isHeaderVisible() {
		const desktopVisible = headerDesktop ? isElementInViewport(headerDesktop) : false
		const mobileVisible = headerMobile ? isElementInViewport(headerMobile) : false
		return desktopVisible || mobileVisible
	}

	// Функция для проверки, находится ли элемент в области видимости
	function isElementInViewport(element) {
		const rect = element.getBoundingClientRect()
		return rect.top >= 0 && rect.left >= 0 && rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) && rect.right <= (window.innerWidth || document.documentElement.clientWidth)
	}

	// Функция для обновления видимости кнопки
	function updateScrollTopButtonVisibility() {
		const headerVisible = isHeaderVisible()

		if (headerVisible) {
			scrollTopBtn.style.display = 'none'
		} else {
			scrollTopBtn.style.display = 'block'
		}
	}

	// Функция для плавного скролла к верху
	function scrollToTop() {
		window.scrollTo({
			top: 0,
			behavior: 'smooth',
		})
	}

	// Обработчик клика/тапа на кнопку
	scrollTopBtn.addEventListener('click', function (e) {
		e.preventDefault()
		scrollToTop()
	})

	// Обработчик события скролла
	let scrollTimeout
	window.addEventListener('scroll', function () {
		// Используем debounce для оптимизации производительности
		clearTimeout(scrollTimeout)
		scrollTimeout = setTimeout(updateScrollTopButtonVisibility, 10)
	})

	// Обработчик изменения размера окна
	window.addEventListener('resize', function () {
		updateScrollTopButtonVisibility()
	})

	// Инициализация - скрываем кнопку при загрузке страницы
	updateScrollTopButtonVisibility()
})
