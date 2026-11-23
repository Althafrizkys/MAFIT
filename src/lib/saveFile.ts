// Hands a file to the user (docs/phase-3-plan.md, decision M).
// Touch devices (iPhone): the share sheet, where "Save to Files" stores it.
// Mouse devices (desktop): a normal download, because the desktop share dialog cannot save.

export type SaveResult = 'shared' | 'downloaded' | 'cancelled'

/**
 * Call straight from a tap handler, with no await before it: the share sheet only opens
 * while the browser still counts the tap as the user's action.
 */
export async function saveFile(file: File): Promise<SaveResult> {
  const touch = window.matchMedia('(pointer: coarse)').matches
  if (touch && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
      throw error
    }
  }

  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  document.body.append(link)
  link.click()
  link.remove()
  // Revoking at once can cancel the download in some browsers.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
  return 'downloaded'
}
