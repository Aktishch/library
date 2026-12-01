import { getData, getTimeFormat, IS_RU, logError, SOURCE } from '@utils'

const DATA_TIMER = getData('timer')

export default (container: Document | HTMLElement = document) => {
  const timer: HTMLDivElement | null = container.querySelector(`*[${DATA_TIMER}]`)

  if (!timer) return

  const stopwatch: HTMLDivElement | null = timer.querySelector(`*[${DATA_TIMER}-stopwatch]`)
  const units: HTMLTimeElement | null = timer.querySelector(`*[${DATA_TIMER}-units]`)
  const turn: HTMLButtonElement | null = timer.querySelector(`*[${DATA_TIMER}-turn]`)
  const reset: HTMLButtonElement | null = timer.querySelector(`*[${DATA_TIMER}-reset]`)

  if (!stopwatch || !units || !turn || !reset) {
    logError(
      IS_RU
        ? `У ${DATA_TIMER} отсутствует дочерний элемент ${DATA_TIMER}-(stopwatch, units, turn, reset)`
        : `The ${DATA_TIMER} does not have a ${DATA_TIMER}-(stopwatch, units, turn, reset) child element`
    )
    return
  }

  const use: SVGUseElement | null = turn.querySelector('use')
  let active: boolean
  let seconds: number
  let minutes: number
  let hours: number
  let steps: number

  const setDefaultState = () => {
    active = false
    seconds = 0
    minutes = 0
    hours = 0
    steps = 0
    units.innerText = '00:00:00'
    use?.setAttribute('href', `${SOURCE}/img/icons.svg#play`)
    stopwatch.style.transform = 'rotate(0deg)'
  }

  const setTime = () => {
    if (active) {
      seconds += 1
      steps += 1

      if (seconds === 60) {
        minutes += 1
        seconds = 0
      }

      if (minutes === 60) {
        hours += 1
        minutes = 0
        seconds = 0
      }

      units.innerText = `${getTimeFormat(hours)}:${getTimeFormat(minutes)}:${getTimeFormat(seconds)}`
      stopwatch.style.transform = `rotate(${6 * steps}deg)`
      setTimeout(setTime, 1000)
    }
  }

  const setActive = () => {
    if (active) {
      active = false
      use?.setAttribute('href', `${SOURCE}/img/icons.svg#play`)
    } else {
      active = true
      use?.setAttribute('href', `${SOURCE}/img/icons.svg#pause`)
      setTime()
    }
  }

  setDefaultState()
  turn.addEventListener('click', setActive)
  reset.addEventListener('click', setDefaultState)
}
