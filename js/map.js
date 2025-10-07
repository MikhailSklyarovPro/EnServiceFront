class MapTooltip {
	constructor() {
		this.tooltip = document.getElementById('map-tooltip')
		this.regionGroups = document.querySelectorAll('.map__service-region__group')
		this.isVisible = false
		this.currentRegion = null

		this.init()
	}

	init() {
		this.regionGroups.forEach(region => {
			region.addEventListener('mouseenter', this.handleMouseEnter.bind(this))
			region.addEventListener('mouseleave', this.handleMouseLeave.bind(this))
		})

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
			const regionName = this.currentRegion.getAttribute('data-region-name')
			this.showTooltip(this.currentRegion, regionName)
		}
	}

	showTooltip(region, text) {
		const coords = this.getCircleCoords(region)
		console.log(this.getCircleCoords(region))

		if (coords) {
			this.tooltip.textContent = text
			this.tooltip.style.left = coords.x + 'px'
			this.tooltip.style.top = coords.y + 'px'
			this.tooltip.classList.add('active')
			this.isVisible = true
		}
	}

	hideTooltip() {
		this.tooltip.classList.remove('active')
		this.isVisible = false
		this.currentRegion = null
	}

	getCircleCoords(regionGroup) {
		const circle = regionGroup.querySelector('.map__label-center')
		if (!circle) return null

		const rect = circle.getBoundingClientRect()

		return {
			x: circle.cx.baseVal.value - 133,
			y: circle.cy.baseVal.value - 75,
		}
	}
}

document.addEventListener('DOMContentLoaded', () => {
	new MapTooltip()
})
