import filtering from '@scripts/filtering'
import { getData, getTouchDevice, IS_RU, logError } from '@utils'
import AirDatepicker, { AirDatepickerLocale, AirDatepickerPosition, AirDatepickerViewsSingle } from 'air-datepicker'
import localeEn from 'air-datepicker/locale/en'

interface Locale extends AirDatepickerLocale {
  default?: AirDatepickerLocale
}

interface CalendarOptions {
  date: Date
  cellType: AirDatepickerViewsSingle
}

if (!IS_RU) {
  AirDatepicker.defaults.locale = (localeEn as Locale).default || localeEn
}

const DATA_DATEPICKER = getData('datepicker')
const EXCLUDE_DATES = [+new Date(2026, 10, 5), +new Date(2026, 11, 7), +new Date(2026, 11, 10)]

const getFancybox = (container: Document | HTMLElement) => {
  const dialog: HTMLDivElement | null = container.querySelector('.f-html')

  return container !== document && dialog ? dialog : ''
}

export const initCalendar = (container: Document | HTMLElement = document) => {
  const calendar: HTMLDivElement | null = container.querySelector(`*[${DATA_DATEPICKER}-calendar]`)

  if (!calendar) return

  const dates: number[] = []
  let timeOut: NodeJS.Timeout | undefined

  const renderCalendarCell = ({ date, cellType }: CalendarOptions) => {
    if (cellType === 'day') {
      if (timeOut) {
        clearTimeout(timeOut)
      }

      const condition = EXCLUDE_DATES.includes(+date)
      const classes = condition
        ? 'btn btn-primary btn-fill text-sm data-active:opacity-50 data-active:pointer-events-none'
        : 'pointer-events-none'
      const attrs: Record<string, string | number | undefined> = {
        'data-filtering-category': 'calendar',
        'data-filtering-value': `${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}`,
        'data-waved': ''
      }

      if (condition) {
        dates.push(+date)
      }

      if (dates.length && dates[0] === +date) {
        attrs['data-active'] = ''
      }

      timeOut = setTimeout(() => {
        dates.length = 0
        filtering(container)
      }, 50)

      return { classes, attrs }
    }
  }

  new AirDatepicker(calendar, {
    onRenderCell: renderCalendarCell,
    selectedDates: [new Date()]
  })

  filtering(container)
}

export default (container: Document | HTMLElement = document) => {
  const datepickers = container.querySelectorAll<HTMLFormElement>(`*[${DATA_DATEPICKER}]`)

  if (!datepickers.length) return

  const wrapper = getFancybox(container)
  const isMobile = wrapper === '' ? getTouchDevice() : false

  datepickers.forEach((datepicker) => {
    const inputMin: HTMLInputElement | null = datepicker.querySelector(`*[${DATA_DATEPICKER}-min]`)
    const inputMax: HTMLInputElement | null = datepicker.querySelector(`*[${DATA_DATEPICKER}-max]`)

    if (!inputMin || !inputMax) {
      logError(
        IS_RU
          ? `У ${DATA_DATEPICKER} отсутствует дочерний элемент ${DATA_DATEPICKER}-(min, max)`
          : `The ${DATA_DATEPICKER} does not have a ${DATA_DATEPICKER}-(min, max) child element`
      )
      return
    }

    const min = new AirDatepicker(inputMin, {
      onSelect({ date }) {
        max.update({
          minDate: String(date)
        })
      },
      container: wrapper,
      isMobile,
      autoClose: true,
      minDate: new Date(),
      position: (inputMin.dataset.position || 'bottom left') as AirDatepickerPosition
    })

    const max = new AirDatepicker(inputMax, {
      onSelect({ date }) {
        min.update({
          maxDate: String(date)
        })
      },
      container: wrapper,
      isMobile,
      autoClose: true,
      minDate: new Date(),
      position: (inputMax.dataset.position || 'bottom left') as AirDatepickerPosition
    })
  })
}
