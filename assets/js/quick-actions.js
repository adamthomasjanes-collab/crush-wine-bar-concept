(() => {
  const dock = document.querySelector('.crush-nav__dock');
  if (!dock) return;
  const update = () => {
    const height = Math.ceil(dock.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--crush-dock-height', height + 'px');
  };
  update();
  if (window.ResizeObserver) new ResizeObserver(update).observe(dock);
})();
