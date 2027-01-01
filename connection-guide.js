(() => {
  const dialog = document.querySelector('.guide-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const image = dialog.querySelector('img');
  let trigger;
  document.querySelectorAll('[data-guide-image]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = link;
      image.src = link.getAttribute('href');
      image.alt = link.querySelector('img').alt;
      dialog.querySelector('h2').textContent = link.closest('article').querySelector('h3').textContent;
      dialog.showModal();
      document.documentElement.classList.add('guide-zoom-open');
    });
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('guide-zoom-open');
    trigger?.focus();
  });
})();
