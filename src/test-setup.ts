import { vi } from 'vitest'

// Aucun test ne sort sur le réseau : chacun simule la réponse dont il a besoin.
vi.stubGlobal('fetch', () => Promise.reject(new Error('Pas de réseau pendant les tests')))

// jsdom n'implémente pas l'ouverture des fenêtres modales.
HTMLDialogElement.prototype.showModal = function () {
  this.setAttribute('open', '')
}
HTMLDialogElement.prototype.close = function () {
  this.removeAttribute('open')
}
