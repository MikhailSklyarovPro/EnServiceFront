class MapTooltip {
	constructor() {
		this.tooltip = document.getElementById('map-tooltip')
		this.regions = document.querySelectorAll('.map__service-region')
		this.isVisible = false
		this.currentRegion = null

		this.init()
	}

	init() {
		// Добавляем обработчики событий для регионов
		this.regions.forEach(region => {
			region.addEventListener('mouseenter', this.handleMouseEnter.bind(this))
			region.addEventListener('mouseleave', this.handleMouseLeave.bind(this))
		})

		// Обработчики для scroll и resize
		window.addEventListener('scroll', this.handleWindowChange.bind(this))
		window.addEventListener('resize', this.handleWindowChange.bind(this))
	}

	handleMouseEnter(event) {
		const region = event.currentTarget
		const regionName = region.getAttribute('data-region-name')

		this.currentRegion = region
		this.showTooltip(region, regionName)
	}

	handleMouseLeave() {
		this.hideTooltip()
	}

	handleWindowChange() {
		if (this.isVisible && this.currentRegion) {
			// Используем requestAnimationFrame для обновления после перерисовки
			requestAnimationFrame(() => {
				const regionName = this.currentRegion.getAttribute('data-region-name')
				this.showTooltip(this.currentRegion, regionName)
			})
		}
	}

	showTooltip(region, text) {
		// Получаем координаты центра path
		const center = this.getPathCenter(region)

		if (center) {
			this.tooltip.textContent = text
			this.tooltip.style.left = center.x + 'px'
			this.tooltip.style.top = center.y + 'px'
			this.tooltip.classList.add('active')
			this.isVisible = true
		}
	}

	hideTooltip() {
		this.tooltip.classList.remove('active')
		this.isVisible = false
		this.currentRegion = null
	}

	getPathCenter(pathElement) {
		const bbox = pathElement.getBoundingClientRect()

		if (bbox.width === 0 || bbox.height === 0) {
			return null
		}

		// Вычисляем центр элемента относительно видимой области (viewport)
		const centerX = bbox.left + bbox.width / 2
		const centerY = bbox.top + bbox.height / 2

		return {
			x: centerX,
			y: centerY,
		}
	}

	// Альтернативный метод для более точного определения центра path
	getPathCenterAlternative(pathElement) {
		try {
			// Получаем SVG элемент
			const svg = pathElement.ownerSVGElement

			// Создаем точку в системе координат SVG
			const pt = svg.createSVGPoint()

			// Получаем bounding box в системе координат SVG
			const bbox = pathElement.getBBox()

			// Вычисляем центр в системе координат SVG
			const centerX = bbox.x + bbox.width / 2
			const centerY = bbox.y + bbox.height / 2

			// Преобразуем координаты SVG в координаты viewport
			pt.x = centerX
			pt.y = centerY

			const svgPoint = pt.matrixTransform(svg.getScreenCTM())

			// Учитываем scroll страницы
			const scrollX = window.pageXOffset || document.documentElement.scrollLeft
			const scrollY = window.pageYOffset || document.documentElement.scrollTop

			return {
				x: svgPoint.x + scrollX,
				y: svgPoint.y + scrollY,
			}
		} catch (error) {
			console.warn('SVG transformation failed, using fallback method:', error)
			return this.getPathCenter(pathElement)
		}
	}
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
	new MapTooltip()
})
