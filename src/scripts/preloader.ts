import { getData, hideScrollbar, IS_RU, logError, showScrollbar } from '@utils'

const DATA_PRELOADER = getData('preloader')
const VISIBLE_CLASSNAMES = ['invisible', 'opacity-0']
const DURATION = 500

const loadTimePreloader = (preloader: HTMLElement | null) => {
  return new Promise<HTMLElement>((resolve, reject) => {
    if (preloader) {
      hideScrollbar()
      preloader.style.transitionDuration = `${DURATION}ms`
      preloader.classList.add(...VISIBLE_CLASSNAMES)

      setTimeout(() => {
        resolve(preloader)
      }, DURATION)
    } else {
      reject(IS_RU ? `${DATA_PRELOADER} не был найден` : `${DATA_PRELOADER} was not found`)
    }
  })
}

export default async (container: Document | HTMLElement = document) => {
  try {
    const preloader = await loadTimePreloader(container.querySelector(`[${DATA_PRELOADER}]`))

    showScrollbar()
    preloader.remove()
  } catch (error) {
    logError(error as string)
  }
}
