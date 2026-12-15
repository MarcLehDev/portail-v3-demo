/**
 * jsdom has no showModal() and close() on <dialog>. This stand-in only opens and closes it and sends the `close` event the
 * browser sends: the focus trap, Escape, the inert page and the focus given back belong to the browser, and are checked
 * in a real Chrome by Playwright (e2e/drawer.spec.ts).
 */
export function installDialogStub(): void {
  if (typeof HTMLDialogElement === 'undefined' || typeof HTMLDialogElement.prototype.showModal === 'function') return;
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement): void {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement): void {
    if (!this.hasAttribute('open')) return;
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}
