import { MEDIA } from '@utils/media'

export const getBreakpoint = (item: HTMLElement) => {
  const value = item.dataset.breakpoint

  return value && value in MEDIA ? MEDIA[value as keyof typeof MEDIA] : null
}
