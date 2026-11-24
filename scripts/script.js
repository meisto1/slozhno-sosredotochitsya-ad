const themes = ['light', 'auto', 'dark'];
const root = document.documentElement;

function readTheme() {
  try {
    const savedTheme = localStorage.getItem('theme');
    return themes.includes(savedTheme) ? savedTheme : 'auto';
  } catch {
    return 'auto';
  }
}

function applyTheme(theme) {
  root.classList.remove(...themes.map((name) => `theme-${name}`));
  root.classList.add(`theme-${theme}`);
}

function setActiveButton(buttons, theme) {
  buttons.forEach((button) => {
    const isActive = button.dataset.theme === theme;
    button.classList.toggle('header__theme-menu-button_active', isActive);
    button.disabled = isActive;
    button.setAttribute('aria-pressed', String(isActive));
  });
}

let activeTheme = readTheme();
applyTheme(activeTheme);

document.addEventListener('DOMContentLoaded', () => {
  const buttons = document.querySelectorAll('.header__theme-menu-button');
  setActiveButton(buttons, activeTheme);

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      activeTheme = button.dataset.theme;
      applyTheme(activeTheme);
      setActiveButton(buttons, activeTheme);

      try {
        localStorage.setItem('theme', activeTheme);
      } catch {
        // Тема действует до перезагрузки, если браузер запретил хранилище.
      }
    });
  });
});
