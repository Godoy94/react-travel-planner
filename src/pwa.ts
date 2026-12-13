/** Registra o service worker (somente em produção) para o app funcionar offline e ser instalável. */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Falha de registro não impede o uso do app
    })
  })
}
