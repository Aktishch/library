import { IS_RU } from '@utils/is-ru'
import { logWarn } from '@utils/log'

interface HandlerOptions {
  file: File
  error: HTMLSpanElement
  type: 'img' | 'doc'
  size: number
}

const ERROR_VISIBLE_CLASSNAMES = ['invisible', 'opacity-0']

export const handleFile = ({ file, error, type, size }: HandlerOptions) => {
  const maxSize = size * Math.pow(1024, 2)
  const errorMessage = {
    type: '',
    size: IS_RU ? `Размер не более ${size} мб` : `The size is not more than ${size} MB`
  }
  let allowedTypes: string[] = []

  if (type === 'img') {
    errorMessage.type = IS_RU ? 'Только jpg или png' : 'Only jpg or png'
    allowedTypes = ['image/jpeg', 'image/png']
  }

  if (type === 'doc') {
    errorMessage.type = IS_RU ? 'Только pdf, docx, jpg или png' : 'Only pdf, docx, jpg or png'
    allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png'
    ]
  }

  if (!allowedTypes.includes(file.type)) {
    error.classList.remove(...ERROR_VISIBLE_CLASSNAMES)
    error.innerText = errorMessage.type
    logWarn(errorMessage.type)
    return false
  }

  if (file.size > maxSize) {
    error.classList.remove(...ERROR_VISIBLE_CLASSNAMES)
    error.innerText = errorMessage.size
    logWarn(errorMessage.size)
    return false
  }

  error.classList.add(...ERROR_VISIBLE_CLASSNAMES)
  return true
}
