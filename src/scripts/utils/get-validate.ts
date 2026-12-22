import { IS_RU } from '@utils/is-ru'
import { logWarn } from '@utils/log'

const INPUT_ERROR_CLASSNAME = 'input-red!'
const ERROR_VISIBLE_CLASSNAMES = ['invisible', 'opacity-0']
const ERROR_MESSAGE = {
  default: IS_RU ? 'Заполните это поле' : 'Fill in this field',
  tel: IS_RU ? 'Введите корректный номер' : 'Enter the correct number',
  email: IS_RU ? 'Введите корректный адрес' : 'Enter the correct address',
  login: IS_RU ? 'Неверный логин' : 'Invalid username',
  password: IS_RU ? 'Неверный пароль' : 'Invalid password',
  select: IS_RU ? 'Выберите вариант' : 'Choose an option',
  description: IS_RU ? 'Введите не менее 10 символов' : 'Enter at least 10 characters',
  file: IS_RU ? 'Загрузите файл' : 'Upload the file'
}

export const getValidate = (form: HTMLFormElement, warn = true) => {
  const labels = form.querySelectorAll<HTMLLabelElement | HTMLDivElement>('*[data-label]')
  let isValid = true
  let firstInvalidInput: HTMLInputElement | null = null

  if (!labels.length) return isValid

  labels.forEach((label) => {
    const input: HTMLInputElement | null = label.querySelector('*[data-input]')
    const error: HTMLSpanElement | null = label.querySelector('*[data-error]')

    if (!input || !error) return

    let invalidInput = false

    const showError = (message = ERROR_MESSAGE.default) => {
      isValid = false
      invalidInput = true

      if (!firstInvalidInput) {
        firstInvalidInput = input
      }

      if (warn) {
        input.classList.add(INPUT_ERROR_CLASSNAME)
        error.classList.remove(...ERROR_VISIBLE_CLASSNAMES)
        error.innerText = message
        logWarn(`input ${input.name}: ${message}`)
      }
    }

    const hideError = () => {
      input.classList.remove(INPUT_ERROR_CLASSNAME)
      error.classList.add(...ERROR_VISIBLE_CLASSNAMES)
    }

    const setMaxLengthTel = (value: number) => {
      if (input.value.length > 0 && input.value.length < value) {
        showError(ERROR_MESSAGE.tel)
      }
    }

    const handleInput = () => {
      if (input.value.length > 0) {
        hideError()
        input.removeEventListener('input', handleInput)
      }
    }

    input.removeEventListener('input', handleInput)

    if (!input.value.length && input.type !== 'file') {
      showError()
      input.addEventListener('input', handleInput)
      return
    }

    hideError()

    switch (input.dataset.input) {
      case 'text': {
        if (input.value.length === 1) {
          showError()
        }

        break
      }

      case 'tel': {
        switch (input.value[0]) {
          case '8': {
            setMaxLengthTel(17)
            break
          }

          case '+': {
            setMaxLengthTel(18)
            break
          }
        }

        break
      }

      case 'email': {
        const regExp = /^\s*([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,8})+\s*$/

        if (!regExp.test(input.value)) {
          showError(ERROR_MESSAGE.email)
        }

        break
      }

      case 'login': {
        const regExp = /^[a-zA-Z0-9]+$/

        if (!regExp.test(input.value)) {
          showError(ERROR_MESSAGE.login)
        }

        break
      }

      case 'password': {
        const regExp = /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/

        if (!regExp.test(input.value)) {
          showError(ERROR_MESSAGE.password)
        }

        break
      }

      case 'select': {
        if (input.value === 'empty') {
          showError(ERROR_MESSAGE.select)
        }

        break
      }

      case 'description': {
        if (input.value.length < 10) {
          showError(ERROR_MESSAGE.description)
        }

        break
      }

      case 'file': {
        const files = input.files

        if (!files || !files.length) {
          showError(ERROR_MESSAGE.file)
        }

        break
      }
    }

    if (invalidInput) {
      input.addEventListener('input', handleInput)
    }
  })

  if (warn && firstInvalidInput) {
    ;(firstInvalidInput as HTMLInputElement).focus()
  }

  return isValid
}
