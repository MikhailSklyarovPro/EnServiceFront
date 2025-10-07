class MapTooltip {
	constructor() {
		this.tooltip = document.getElementById('map-tooltip')
		this.regionGroups = document.querySelectorAll('.map__service-region__group')
		this.svg = document.querySelector('.map__svg')
		this.isVisible = false
		this.currentRegion = null
		this.currentRegionName = null
		this.isCalculating = false // Флаг для предотвращения рекурсии

		this.init()
	}

	init() {
		this.regionGroups.forEach(region => {
			region.addEventListener('mouseenter', this.handleMouseEnter.bind(this))
			region.addEventListener('mouseleave', this.handleMouseLeave.bind(this))
		})

		window.addEventListener('resize', this.handleWindowChange.bind(this))
	}

	handleMouseEnter(event) {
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
}

document.addEventListener('DOMContentLoaded', () => {
	new MapTooltip()
})
