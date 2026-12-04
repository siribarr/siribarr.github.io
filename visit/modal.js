(() => {
  const launch = document.querySelector('.visit-launch');
  const dialog = document.querySelector('.visit-dialog');
  if (!launch || !dialog || typeof dialog.showModal !== 'function') return;

  const display = dialog.querySelector('.visit-display');
  const canvas = dialog.querySelector('.visit-canvas');
  const zoom = dialog.querySelector('.visit-zoom');
  const close = dialog.querySelector('.visit-close');
  const restart = dialog.querySelector('.visit-restart');
  let frame;
  const fit = () => {
    zoom.hidden = !dialog.classList.contains('visit-enlarged') && canvas.clientWidth >= 800;
    if (frame) frame.style.transform = `scale(${canvas.clientWidth / 800})`;
  };
  new ResizeObserver(fit).observe(canvas);
  function setZoom(enlarged) {
    dialog.classList.toggle('visit-enlarged', enlarged);
    zoom.setAttribute('aria-pressed', String(enlarged));
    zoom.textContent = enlarged ? 'Fit' : 'Enlarge';
    fit();
    display.scrollLeft = enlarged ? (canvas.clientWidth - display.clientWidth) / 2 : 0;
    display.scrollTop = 0;
  }
  zoom.addEventListener('click', () => setZoom(zoom.getAttribute('aria-pressed') !== 'true'));

  function start() {
    restart.hidden = true;
    // A fresh frame clears the previous visit's navigation and stops its audio.
    frame?.remove();
    frame = document.createElement('iframe');
    frame.title = 'Halyx visitor display';
    frame.width = '800';
    frame.height = '480';
    frame.src = 'visit/native/bench.html?start';
    frame.addEventListener('load', () => {
      // Keyboard events inside the same-origin display do not bubble to dialog.
      frame.contentDocument.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !event.defaultPrevented) {
          event.preventDefault();
          dialog.close();
        }
      });
    });
    canvas.append(frame);
    fit();
  }

  launch.setAttribute('aria-haspopup', 'dialog');
  launch.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
    document.documentElement.classList.add('visit-open');
    setZoom(false);
    start();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    frame?.remove();
    frame = null;
    document.documentElement.classList.remove('visit-open');
    launch.focus({preventScroll: true});
  });
  restart.addEventListener('click', () => {
    start();
    close.focus();
  });
  window.addEventListener('message', event => {
    if (!dialog.open || event.origin !== location.origin || event.source !== frame?.contentWindow) return;
    if (event.data === 'leave-visit') dialog.close();
    if (event.data === 'visit-finished') {
      restart.hidden = false;
      restart.focus({preventScroll: true});
    }
  });
})();
