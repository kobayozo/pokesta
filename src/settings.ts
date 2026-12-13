const SILENT_KEY = 'pocket-study-silent'

export function isSilent(): boolean {
  try {
    return localStorage.getItem(SILENT_KEY) === '1'
  } catch {
    return false
  }
}

export function setSilent(on: boolean): void {
  localStorage.setItem(SILENT_KEY, on ? '1' : '0')
}
