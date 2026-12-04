(() => {
  const button = document.querySelector('[data-share-kind]');
  const kind = button.dataset.shareKind;
  const status = document.getElementById('share-status');
  const field = document.getElementById('share-url');
  const canonical = new URL(document.querySelector('link[rel="canonical"]').href);
  // Preview links stay on this machine until the approved build is published.
  const url = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
    ? new URL(canonical.pathname, location.origin).href
    : canonical.href;

  if (!navigator.share) button.textContent = 'Copy ' + kind + ' link';
  button.hidden = false;
  button.addEventListener('click', async () => {
    status.textContent = '';
    field.hidden = true;
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = kind.charAt(0).toUpperCase() + kind.slice(1) + ' link copied.';
    } catch {
      field.value = url;
      field.hidden = false;
      field.focus();
      field.select();
      status.textContent = 'Copy the selected ' + kind + ' link.';
    }
  });
})();
