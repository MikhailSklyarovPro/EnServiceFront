class MapTooltip {
	constructor() {
		this.tooltip = document.getElementById('map-tooltip')
		this.regionGroups = document.querySelectorAll('.map__service-region__group')
		this.svg = document.querySelector('.map__svg')
		this.wrapperSvg = document.querySelector('.map__wrpper-svg')
		this.isVisible = false
		this.currentRegion = null
		this.currentRegionName = null
		this.isCalculating = false // Флаг для предотвращения рекурсии
		this.isDragging = false
		this.startX = 0
		this.scrollLeft = 0
		this.lastTouchTime = 0

		this.init()
	}

	init() {
		this.regionGroups.forEach(region => {
			// Добавляем обработчики для hover
			region.addEventListener('mouseenter', this.handleMouseEnter.bind(this))
			region.addEventListener('mouseleave', this.handleMouseLeave.bind(this))

			// Добавляем обработчики для touch - используем touchstart для мгновенного отклика
			region.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false })
			region.addEventListener('touchend', this.handleTouchEnd.bind(this))
		})

		// Скрываем подсказку при клике вне региона
		document.addEventListener('click', e => {
			if (!e.target.closest('.map__service-region__group') && this.isVisible) {
				this.hideTooltip()
			}
		})

		// Скрываем подсказку при тапе вне региона
		document.addEventListener('touchstart', e => {
			if (!e.target.closest('.map__service-region__group') && this.isVisible) {
				this.hideTooltip()
			}
		})

		window.addEventListener('resize', this.handleWindowChange.bind(this))

		// Добавляем обработчики для скролла мышью
		this.initMouseScroll()
	}

	// Обработчик для touch - мгновенный отклик
	handleTouchStart(event) {
		// Проверяем размер экрана
		if (window.innerWidth < 1000) {
			return // Не показываем подсказки на экранах меньше 1000px
		}

		event.preventDefault()
		event.stopPropagation()

		const currentTime = new Date().getTime()
		// Защита от быстрых повторных тапов
		if (currentTime - this.lastTouchTime < 300) {
			return
		}
		this.lastTouchTime = currentTime

		const region = event.currentTarget
		const regionName = region.getAttribute('data-region-name')

		// Если уже показывается подсказка для этого региона, скрываем её
		if (this.isVisible && this.currentRegion === region) {
			this.hideTooltip()
			return
		}

		this.currentRegion = region
		this.currentRegionName = regionName

		// Сразу сбрасываем все кастомные свойства
		this.tooltip.style.removeProperty('--arrow-offset')

		this.showTooltip(region, regionName)
	}

	handleTouchEnd(event) {
		event.preventDefault()
		event.stopPropagation()
		// Не скрываем подсказку сразу при touchend, чтобы она оставалась видимой
	}

	handleMouseEnter(event) {
		// Проверяем размер экрана
		if (window.innerWidth < 1000) {
			return // Не показываем подсказки на экранах меньше 1000px
		}

		const region = event.currentTarget
		const regionName = region.getAttribute('data-region-name')
		this.currentRegion = region
		this.currentRegionName = regionName

		// Сразу сбрасываем все кастомные свойства
		this.tooltip.style.removeProperty('--arrow-offset')

		this.showTooltip(region, regionName)
	}

	handleMouseLeave() {
		this.hideTooltip()
	}

	handleWindowChange() {
		// При ресайзе проверяем размер экрана
		if (window.innerWidth < 1000) {
			this.hideTooltip() // Скрываем подсказку если экран стал меньше 1000px
			return
		}

		if (this.isVisible && this.currentRegion) {
			this.showTooltip(this.currentRegion, this.currentRegionName)
		}
	}

	showTooltip(region, text) {
		if (this.isCalculating) return // Защита от рекурсии

		const coords = this.getCalculatedCoords(region)

		if (coords) {
			// Сначала устанавливаем все стили
			this.tooltip.textContent = text
			this.tooltip.style.left = coords.x + 'px'
			this.tooltip.style.top = coords.y + 'px'
			this.tooltip.style.setProperty('--arrow-offset', coords.arrowOffset + 'px')

			// Теперь показываем подсказку
			this.tooltip.classList.add('active')
			this.isVisible = true
		}
	}

	hideTooltip() {
		this.tooltip.classList.remove('active')
		this.isVisible = false
		this.currentRegion = null
		this.currentRegionName = null
	}

	getCalculatedCoords(regionGroup) {
		if (this.isCalculating) return null
		this.isCalculating = true

		const circle = regionGroup.querySelector('.map__label-center')
		if (!circle) {
			this.isCalculating = false
			return null
		}

		// Получаем координаты круга в системе координат SVG
		const circleX = circle.cx.baseVal.value
		const circleY = circle.cy.baseVal.value

		// Получаем размеры SVG и viewport
		const svgRect = this.svg.getBoundingClientRect()
		const viewportWidth = window.innerWidth
		const viewportHeight = window.innerHeight

		// Рассчитываем коэффициенты масштабирования
		const scaleX = svgRect.width / 1920
		const scaleY = svgRect.height / 1000

		// Рассчитываем позицию круга относительно viewport с учетом масштабирования
		const circleScreenX = circleX * scaleX
		const circleScreenY = circleY * scaleY

		// Сохраняем текущее состояние
		const wasActive = this.tooltip.classList.contains('active')
		const currentText = this.tooltip.textContent

		// Временно устанавливаем текст и показываем тултип для получения размеров
		this.tooltip.textContent = this.currentRegionName
		this.tooltip.style.visibility = 'hidden'
		this.tooltip.style.opacity = '0'
		this.tooltip.classList.add('active')

		// Получаем размеры тултипа
		const tooltipRect = this.tooltip.getBoundingClientRect()
		const tooltipWidth = tooltipRect.width
		const tooltipHeight = tooltipRect.height

		// Восстанавливаем состояние
		if (!wasActive) {
			this.tooltip.classList.remove('active')
		}
		this.tooltip.textContent = currentText
		this.tooltip.style.visibility = ''
		this.tooltip.style.opacity = ''

		// Рассчитываем базовую позицию тултипа (центрируем по горизонтали, показываем сверху)
		let x = circleScreenX - tooltipWidth / 2
		let y = circleScreenY - tooltipHeight - 10 // 10px отступ от точки

		let arrowOffset = 0

		// Проверяем границы viewport и корректируем позицию

		// Проверка левой границы
		if (x < 4) {
			x = 4
			// Рассчитываем смещение стрелки: центр круга минус центр тултипа
			const circleCenterX = circleScreenX
			const tooltipCenterX = x + tooltipWidth / 2
			arrowOffset = circleCenterX - tooltipCenterX
		}

		// Проверка правой границы
		if (x + tooltipWidth > viewportWidth - 4) {
			x = viewportWidth - tooltipWidth - 4
			// Рассчитываем смещение стрелки: центр круга минус центр тултипа
			const circleCenterX = circleScreenX
			const tooltipCenterX = x + tooltipWidth / 2
			arrowOffset = circleCenterX - tooltipCenterX
		}

		// Проверка верхней границы
		if (y < 4) {
			// Если не помещается сверху, показываем снизу от точки
			y = circleScreenY + 20
		}

		// Проверка нижней границы
		if (y + tooltipHeight > viewportHeight - 4) {
			y = viewportHeight - tooltipHeight - 4
			// Если не помещается снизу, возвращаем наверх
			if (circleScreenY - tooltipHeight - 10 >= 4) {
				y = circleScreenY - tooltipHeight - 10
			}
		}

		// Ограничиваем смещение стрелки, чтобы она не выходила за границы тултипа
		const maxArrowOffset = tooltipWidth / 2 - 8
		arrowOffset = Math.max(-maxArrowOffset, Math.min(arrowOffset, maxArrowOffset))

		this.isCalculating = false

		return {
			x: Math.max(4, Math.min(x, viewportWidth - tooltipWidth - 4)),
			y: Math.max(4, Math.min(y, viewportHeight - tooltipHeight - 4)),
			arrowOffset: arrowOffset,
		}
	}

	// Инициализация скролла мышью
	initMouseScroll() {
		if (!this.wrapperSvg) return

		this.wrapperSvg.addEventListener('mousedown', e => {
			this.isDragging = true
			this.startX = e.pageX - this.wrapperSvg.offsetLeft
			this.scrollLeft = this.wrapperSvg.scrollLeft
			this.wrapperSvg.style.cursor = 'grabbing'
			this.wrapperSvg.style.userSelect = 'none'
		})

		this.wrapperSvg.addEventListener('mouseleave', () => {
			this.isDragging = false
			this.wrapperSvg.style.cursor = 'grab'
			this.wrapperSvg.style.userSelect = 'auto'
		})

		this.wrapperSvg.addEventListener('mouseup', () => {
			this.isDragging = false
			this.wrapperSvg.style.cursor = 'grab'
			this.wrapperSvg.style.userSelect = 'auto'
		})

		this.wrapperSvg.addEventListener('mousemove', e => {
			if (!this.isDragging) return
			e.preventDefault()
			const x = e.pageX - this.wrapperSvg.offsetLeft
			const walk = (x - this.startX) * 2 // Умножаем для более плавного скролла
			this.wrapperSvg.scrollLeft = this.scrollLeft - walk
		})
	}
}

document.addEventListener('DOMContentLoaded', () => {
	new MapTooltip()
})
