/** Opens the app fresh on Home: after the data was replaced or deleted, nothing on screen is valid. */
export function restartApp() {
  window.history.replaceState(null, '', window.location.pathname)
  window.location.reload()
}
