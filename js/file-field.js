document.addEventListener('DOMContentLoaded', function () {
	// Элементы DOM
	const fileInput = document.getElementById('file-input')
	const fileUploadContainer = document.getElementById('file-upload-container')
	const fileUploadError = document.querySelector('.file-upload-error')
	const fileList = document.getElementById('file-list')
	const sendBtn = document.getElementById('send-btn')
	const careerCard = document.querySelector('.career-card')
	const careerCardError = document.querySelector('.career-card--error')
	const careerCardSuccess = document.querySelector('.career-card--success')

	// Массив для хранения файлов
	let files = []
	let errorTimeout = null

	// Функция для обновления состояния кнопки отправки
	function updateSendButtonState() {
		// Кнопка активна только если есть хотя бы один файл и ни один файл не загружается
		const hasFiles = files.length > 0
		const isUploading = files.some(fileObj => fileObj.isUploading)
		sendBtn.disabled = !hasFiles || isUploading
	}

	// Функция для показа ошибки
	function showError(message) {
		// Очищаем предыдущий таймер
		if (errorTimeout) {
			clearTimeout(errorTimeout)
		}

		// Устанавливаем текст ошибки
		fileUploadError.textContent = message
		fileUploadError.classList.remove('hidden')

		// Скрываем ошибку через 5 секунд
		errorTimeout = setTimeout(() => {
			fileUploadError.classList.add('hidden')
		}, 5000)
	}

	// Функция для скрытия ошибки
	function hideError() {
		if (errorTimeout) {
			clearTimeout(errorTimeout)
			errorTimeout = null
		}
		fileUploadError.classList.add('hidden')
	}

	// Валидация файлов
	function validateFiles(fileList) {
		const maxFiles = 3
		const maxSize = 20 * 1024 * 1024 // 20 МБ в байтах
		const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']

		// Проверка количества файлов
		if (files.length + fileList.length > maxFiles) {
			return { isValid: false, error: `Максимальное количество файлов: ${maxFiles}` }
		}

		// Проверка каждого файла
		for (let file of fileList) {
			// Проверка типа файла
			if (!allowedTypes.includes(file.type)) {
				return { isValid: false, error: 'Недопустимый формат файла. Разрешены только PDF, DOC, DOCX' }
			}

			// Проверка размера файла
			if (file.size > maxSize) {
				return { isValid: false, error: 'Размер файла превышает 20 МБ' }
			}
		}

		return { isValid: true }
	}

	// Добавление файлов
	function addFiles(newFiles) {
		const validation = validateFiles(newFiles)

		if (!validation.isValid) {
			// Показываем ошибку
			showError(validation.error)
			return
		}

		// Скрываем ошибку, если была
		hideError()

		// Добавить файлы в массив
		for (let file of newFiles) {
			files.push({
				file: file,
				id: Date.now() + Math.random(), // Уникальный ID для файла
				isUploading: true,
			})
		}

		// Обновить отображение списка файлов
		renderFileList()

		// Обновляем состояние кнопки (будет disabled, так как файлы загружаются)
		updateSendButtonState()

		// Имитация загрузки файлов (в реальном приложении здесь был бы реальный процесс загрузки)
		setTimeout(() => {
			for (let fileObj of files) {
				if (fileObj.isUploading) {
					fileObj.isUploading = false
				}
			}
			renderFileList()
			// После завершения загрузки обновляем состояние кнопки
			updateSendButtonState()
		}, 3000)
	}

	// Отображение списка файлов
	function renderFileList() {
		fileList.innerHTML = ''

		files.forEach(fileObj => {
			const fileItem = document.createElement('div')
			fileItem.className = 'file-item caption'
			fileItem.dataset.id = fileObj.id

			const fileName = document.createElement('span')
			fileName.className = 'file-name'
			fileName.textContent = fileObj.file.name

			const removeBtn = document.createElement('button')
			removeBtn.className = 'file-remove'
			removeBtn.type = 'button'
			removeBtn.innerHTML = fileObj.isUploading ? '<div class="loader"></div>' : '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 13L13 3M13 13L3 3" stroke="#414042" stroke-width="1.5" stroke-linecap="round"/></svg>'

			if (!fileObj.isUploading) {
				removeBtn.addEventListener('click', e => {
					e.stopPropagation() // Предотвращаем всплытие события к контейнеру
					removeFile(fileObj.id)
				})
			}

			fileItem.appendChild(fileName)
			fileItem.appendChild(removeBtn)
			fileList.appendChild(fileItem)
		})
	}

	// Удаление файла
	function removeFile(fileId) {
		files = files.filter(fileObj => fileObj.id !== fileId)
		renderFileList()
		updateSendButtonState()
	}

	// Обработчик выбора файлов через input
	fileInput.addEventListener('change', function (e) {
		if (e.target.files.length > 0) {
			addFiles(Array.from(e.target.files))
			fileInput.value = '' // Сброс значения input для возможности повторного выбора тех же файлов
		}
	})

	// Обработчики для drag-and-drop
	fileUploadContainer.addEventListener('dragover', function (e) {
		e.preventDefault()
		fileUploadContainer.classList.add('dragover')
	})

	fileUploadContainer.addEventListener('dragleave', function (e) {
		e.preventDefault()
		if (!fileUploadContainer.contains(e.relatedTarget)) {
			fileUploadContainer.classList.remove('dragover')
		}
	})

	fileUploadContainer.addEventListener('drop', function (e) {
		e.preventDefault()
		fileUploadContainer.classList.remove('dragover')

		if (e.dataTransfer.files.length > 0) {
			addFiles(Array.from(e.dataTransfer.files))
		}
	})

	// Обработчик клика по контейнеру для открытия диалога выбора файлов
	fileUploadContainer.addEventListener('click', function (e) {
		// Открываем диалог выбора файлов только при клике на саму область загрузки,
		// но не на уже загруженные файлы или кнопки удаления
		if (!e.target.closest('.file-item') && e.target !== fileInput) {
			fileInput.click()
		}
	})

	// Убираем стандартное поведение label и добавляем открытие проводника
	const fileUploadLabel = document.querySelector('.file-upload-label')
	if (fileUploadLabel) {
		// Убираем стандартное поведение (чтобы избежать двойного вызова)
		fileUploadLabel.addEventListener('click', function (e) {
			e.preventDefault()
			e.stopPropagation()
			// Открываем проводник при клике на текст
			fileInput.click()
		})
	}

	// Обработчик отправки формы
	sendBtn.addEventListener('click', async function () {
		// Показываем ошибку, если нет файлов (дополнительная проверка)
		if (files.length === 0) {
			showError('Пожалуйста, добавьте хотя бы один файл')
			return
		}

		// Показать индикатор загрузки на кнопке
		const originalText = sendBtn.innerHTML
		sendBtn.innerHTML = '<div class="loader"></div>'
		sendBtn.disabled = true

		try {
			// Создание FormData для отправки файлов
			const formData = new FormData()
			files.forEach((fileObj, index) => {
				formData.append(`file${index}`, fileObj.file)
			})

			// Отправка на сервер (имитация)
			const response = await fetch('https://my.test', {
				method: 'POST',
				body: formData,
			})

			// Имитация задержки ответа
			await new Promise(resolve => setTimeout(resolve, 2000))

			// В реальном приложении здесь был бы анализ response
			// Для демонстрации делаем успешнкю отправку
			const isSuccess = true

			if (isSuccess) {
				// Успешная отправка
				careerCard.style.display = 'none'
				careerCardSuccess.style.display = 'flex'
			} else {
				// Ошибка отправки
				careerCard.style.display = 'none'
				careerCardError.style.display = 'flex'
				// Показываем ошибку отправки
				showError('Ошибка отправки файлов. Попробуйте еще раз.')
			}
		} catch (error) {
			// Ошибка сети или другая ошибка
			careerCard.style.display = 'none'
			careerCardSuccess.style.display = 'flex'
			// Показываем ошибку сети
			showError('Ошибка сети. Проверьте подключение и попробуйте еще раз.')
		} finally {
			// Восстановить кнопку
			sendBtn.innerHTML = originalText
			updateSendButtonState() // Используем нашу функцию вместо простой проверки
		}
	})

	// Инициализация начального состояния кнопки
	updateSendButtonState()
})
