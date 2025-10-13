document.addEventListener('DOMContentLoaded', function () {
	const burgerMenu = document.querySelector('.header--desktop .burger-menu')
	const mobileMenu = document.querySelector('.header--mobile')
	const closeButton = mobileMenu.querySelector('.header--mobile .close')
	const menuLinks = mobileMenu.querySelectorAll('.header--mobile a')

	// Функция для открытия меню
	function openMenu() {
		mobileMenu.classList.add('header--mobile-open')
		document.body.style.overflow = 'hidden' // Блокируем прокрутку фона
	}

	// Функция для закрытия меню с анимацией
	function closeMenuWithAnimation() {
		mobileMenu.classList.remove('header--mobile-open')
		document.body.style.overflow = '' // Восстанавливаем прокрутку
	}

	// Функция для мгновенного закрытия меню
	function closeMenuInstantly() {
		mobileMenu.style.transition = 'none'
		mobileMenu.classList.remove('header--mobile-open')

		// После небольшой задержки возвращаем transition
		setTimeout(() => {
			mobileMenu.style.transition = ''
		}, 10)

		document.body.style.overflow = '' // Восстанавливаем прокрутку
	}

	// Открытие меню по клику на бургер
	burgerMenu.addEventListener('click', openMenu)

	// Закрытие меню по клику на крестик
	closeButton.addEventListener('click', closeMenuWithAnimation)

	// Закрытие меню по клику на пункты меню
	menuLinks.forEach(link => {
		link.addEventListener('click', closeMenuInstantly)
	})

	// Закрытие меню при клике вне области меню
	mobileMenu.addEventListener('click', function (e) {
		if (e.target === mobileMenu) {
			closeMenuWithAnimation()
		}
	})
})
