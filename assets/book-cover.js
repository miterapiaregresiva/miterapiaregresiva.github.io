// Portada ampliada en las fichas de libro: abre el <dialog> nativo
// (Esc y el foco los gestiona el navegador) y cierra al pulsar fuera de la imagen.
document.querySelectorAll('[data-cover-zoom]').forEach(button => {
  const dialog = button.closest('.book-cover')?.querySelector('dialog.book-zoom');
  if (!dialog || typeof dialog.showModal !== 'function') {
    button.removeAttribute('aria-haspopup');
    button.disabled = true;
    return;
  }
  button.addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
});
