import { getTouchDevice } from '@utils/get-touch-device'
import { HTML } from '@utils/html'

const SCROLLBAR_HIDDEN_CLASSNAME = 'overflow-hidden'

export const showScrollbar = () => {
  if (!getTouchDevice()) {
    HTML.style.removeProperty('margin-right')
  }

  HTML.classList.remove(SCROLLBAR_HIDDEN_CLASSNAME)
}

export const hideScrollbar = () => {
  if (!getTouchDevice()) {
    const scrollbarWidth = window.innerWidth - HTML.clientWidth

    if (scrollbarWidth > 0) {
      HTML.style.marginRight = `${scrollbarWidth}px`
    }
  }

  HTML.classList.add(SCROLLBAR_HIDDEN_CLASSNAME)
}
