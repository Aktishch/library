import { IS_RU } from '@utils/is-ru'

interface FileOptions {
  file: File
  url: string
}

export const uploadFile = (file: File) => {
  return new Promise<FileOptions>((resolve, reject) => {
    const reader = new FileReader()

    const setError = () => {
      reject(new Error(IS_RU ? 'Ошибка при загрузке файла' : 'File upload error'))
    }

    const readFile = () => {
      if (typeof reader.result === 'string') {
        resolve({ file, url: reader.result })
      } else {
        setError()
      }
    }

    reader.addEventListener('load', readFile, { once: true })
    reader.addEventListener('error', setError, { once: true })
    reader.readAsDataURL(file)
  })
}
