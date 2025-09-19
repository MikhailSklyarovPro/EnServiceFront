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
			threshold: 0.1, // Срабатывает когда 10% элемента видно
		}
	)

	// Начинаем наблюдение для каждого элемента
	fadeElements.forEach(element => {
		observer.observe(element)
	})
})
