// Ejecución inmediata antes de renderizar el body para evitar parpadeos de tema, colores empresariales y sidebar
(function () {
  const STORAGE_KEY_THEME = 'theme';
  const STORAGE_KEY_SIDEBAR = 'elpuntotech_sidebar_colapsado';
  const STORAGE_KEY_CUSTOM = 'elpuntotech_tema_personalizado_v1';
  const STYLE_TAG_ID = 'elpuntotech-custom-theme';

  const DEFAULT_CUSTOM_THEME = {
    dark: {
      accent: '#38bdf8',
      bgGeneral: '#0b1120',
      bgChrome: '#182234',
      bgCard: '#1e293b',
      bgInput: '#0f172a'
    },
    light: {
      accent: '#1769aa',
      bgGeneral: '#eef0f2',
      bgChrome: '#f5f6f7',
      bgCard: '#f8f9fa',
      bgInput: '#ffffff'
    }
  };

  const THEME_PRESETS = [
    {
      id: 'azul-tech',
      nombre: 'Azul Tech (Base)',
      dark: { accent: '#38bdf8', bgGeneral: '#0b1120', bgChrome: '#182234', bgCard: '#1e293b', bgInput: '#0f172a' },
      light: { accent: '#1769aa', bgGeneral: '#eef0f2', bgChrome: '#f5f6f7', bgCard: '#f8f9fa', bgInput: '#ffffff' }
    },
    {
      id: 'verde-esmeralda',
      nombre: 'Verde Esmeralda',
      dark: { accent: '#10b981', bgGeneral: '#061511', bgChrome: '#0c241d', bgCard: '#123128', bgInput: '#081b16' },
      light: { accent: '#047857', bgGeneral: '#ecf5f1', bgChrome: '#f3f9f6', bgCard: '#f8fcfa', bgInput: '#ffffff' }
    },
    {
      id: 'naranja-industrial',
      nombre: 'Naranja Industrial',
      dark: { accent: '#f97316', bgGeneral: '#14110f', bgChrome: '#211b17', bgCard: '#2b231e', bgInput: '#181411' },
      light: { accent: '#c2410c', bgGeneral: '#f5f0ec', bgChrome: '#faf6f3', bgCard: '#fcfaf8', bgInput: '#ffffff' }
    },
    {
      id: 'rojo-corporativo',
      nombre: 'Rojo Corporativo',
      dark: { accent: '#f43f5e', bgGeneral: '#150b10', bgChrome: '#23121a', bgCard: '#2e1822', bgInput: '#190d13' },
      light: { accent: '#be123c', bgGeneral: '#f6eef0', bgChrome: '#faf4f5', bgCard: '#fcf9fa', bgInput: '#ffffff' }
    },
    {
      id: 'violeta-tech',
      nombre: 'Violeta Innovación',
      dark: { accent: '#a78bfa', bgGeneral: '#0f0c1d', bgChrome: '#191430', bgCard: '#221b40', bgInput: '#120e24' },
      light: { accent: '#6d28d9', bgGeneral: '#f0eef6', bgChrome: '#f6f4fa', bgCard: '#faf9fc', bgInput: '#ffffff' }
    },
    {
      id: 'grafito-dorado',
      nombre: 'Grafito y Ámbar',
      dark: { accent: '#f59e0b', bgGeneral: '#111113', bgChrome: '#1b1b1f', bgCard: '#242429', bgInput: '#151518' },
      light: { accent: '#b45309', bgGeneral: '#f3f2ef', bgChrome: '#f8f7f5', bgCard: '#fbfbfa', bgInput: '#ffffff' }
    }
  ];

  function normalizeHex(hex, fallback) {
    if (typeof hex !== 'string') return fallback || '#38bdf8';
    const clean = hex.trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(clean)) {
      return '#' + clean.split('').map(function (c) { return c + c; }).join('').toLowerCase();
    }
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      return '#' + clean.toLowerCase();
    }
    return fallback || '#38bdf8';
  }

  function hexToRgb(hex) {
    const norm = normalizeHex(hex, '#000000').slice(1);
    return {
      r: parseInt(norm.slice(0, 2), 16),
      g: parseInt(norm.slice(2, 4), 16),
      b: parseInt(norm.slice(4, 6), 16)
    };
  }

  function rgbToHex(r, g, b) {
    const clamp = function (v) {
      return Math.max(0, Math.min(255, Math.round(v)));
    };
    return (
      '#' +
      [clamp(r), clamp(g), clamp(b)]
        .map(function (n) { return n.toString(16).padStart(2, '0'); })
        .join('')
    );
  }

  function mixHex(hexA, hexB, weightB) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    const w = Math.max(0, Math.min(1, Number(weightB) || 0));
    return rgbToHex(
      a.r * (1 - w) + b.r * w,
      a.g * (1 - w) + b.g * w,
      a.b * (1 - w) + b.b * w
    );
  }

  function getLuminance(hex) {
    const rgb = hexToRgb(hex);
    const toLinear = function (c) {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);
  }

  function sanitizeModePalette(raw, fallbackMode) {
    const src = raw && typeof raw === 'object' ? raw : {};
    return {
      accent: normalizeHex(src.accent, fallbackMode.accent),
      bgGeneral: normalizeHex(src.bgGeneral, fallbackMode.bgGeneral),
      bgChrome: normalizeHex(src.bgChrome, fallbackMode.bgChrome),
      bgCard: normalizeHex(src.bgCard, fallbackMode.bgCard),
      bgInput: normalizeHex(src.bgInput, fallbackMode.bgInput)
    };
  }

  function sanitizeCustomTheme(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    return {
      dark: sanitizeModePalette(src.dark, DEFAULT_CUSTOM_THEME.dark),
      light: sanitizeModePalette(src.light, DEFAULT_CUSTOM_THEME.light)
    };
  }

  function buildModeDeclarations(palette, isDefaultDark, isDefaultLight) {
    const surfaceLum = getLuminance(palette.bgCard);
    const isLightSurface = surfaceLum > 0.45;

    const accentRgb = hexToRgb(palette.accent);
    const accentLum = getLuminance(palette.accent);
    const accentContrast = accentLum > 0.36 ? '#0b1120' : '#ffffff';
    const accentHover = isLightSurface
      ? mixHex(palette.accent, '#000000', 0.14)
      : mixHex(palette.accent, '#ffffff', 0.18);

    const textPrimary = isLightSurface ? '#1f2933' : '#f1f5f9';
    const textSecondary = isLightSurface ? '#59636e' : '#94a3b8';

    const borderStrong = isDefaultLight
      ? '#aeb5bd'
      : isDefaultDark
        ? '#334155'
        : isLightSurface
          ? mixHex(palette.bgCard, '#1f2933', 0.28)
          : mixHex(palette.bgCard, '#f1f5f9', 0.16);

    const borderSubtle = isDefaultLight
      ? '#cbd5e1'
      : isDefaultDark
        ? '#334155'
        : isLightSurface
          ? mixHex(palette.bgCard, '#1f2933', 0.16)
          : mixHex(palette.bgCard, '#f1f5f9', 0.14);

    const btnThemeBg = isDefaultLight
      ? '#e4e7ea'
      : isDefaultDark
        ? '#1e293b'
        : isLightSurface
          ? mixHex(palette.bgChrome, '#1f2933', 0.07)
          : palette.bgCard;

    const btnThemeHover = isDefaultLight
      ? '#d7dce1'
      : isDefaultDark
        ? '#334155'
        : isLightSurface
          ? mixHex(palette.bgChrome, '#1f2933', 0.13)
          : mixHex(palette.bgCard, '#ffffff', 0.1);

    const btnThemeBorder = isDefaultLight
      ? '#9da5ae'
      : isDefaultDark
        ? '#475569'
        : isLightSurface
          ? mixHex(palette.bgChrome, '#1f2933', 0.32)
          : mixHex(palette.bgCard, '#f1f5f9', 0.24);

    return [
      '  --bg-general: ' + palette.bgGeneral + ';',
      '  --bg-chrome: ' + palette.bgChrome + ';',
      '  --bg-card: ' + palette.bgCard + ';',
      '  --bg-input: ' + palette.bgInput + ';',
      '  --text-primary: ' + textPrimary + ';',
      '  --text-secondary: ' + textSecondary + ';',
      '  --accent: ' + palette.accent + ';',
      '  --accent-hover: ' + accentHover + ';',
      '  --accent-contrast: ' + accentContrast + ';',
      '  --accent-ring: rgba(' + accentRgb.r + ', ' + accentRgb.g + ', ' + accentRgb.b + ', 0.22);',
      '  --accent-soft-5: rgba(' + accentRgb.r + ', ' + accentRgb.g + ', ' + accentRgb.b + ', 0.06);',
      '  --accent-soft-9: rgba(' + accentRgb.r + ', ' + accentRgb.g + ', ' + accentRgb.b + ', 0.10);',
      '  --accent-soft-14: rgba(' + accentRgb.r + ', ' + accentRgb.g + ', ' + accentRgb.b + ', 0.15);',
      '  --border-strong: ' + borderStrong + ';',
      '  --border-subtle: ' + borderSubtle + ';',
      '  --btn-theme-bg: ' + btnThemeBg + ';',
      '  --btn-theme-hover: ' + btnThemeHover + ';',
      '  --btn-theme-border: ' + btnThemeBorder + ';',
      '  color-scheme: ' + (isLightSurface ? 'light' : 'dark') + ';'
    ].join('\n');
  }

  function isEqualPalette(a, b) {
    return (
      a.accent === b.accent &&
      a.bgGeneral === b.bgGeneral &&
      a.bgChrome === b.bgChrome &&
      a.bgCard === b.bgCard &&
      a.bgInput === b.bgInput
    );
  }

  function applyCustomTheme(themeObj) {
    const clean = sanitizeCustomTheme(themeObj);
    let styleEl = document.getElementById(STYLE_TAG_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_TAG_ID;
      (document.head || document.documentElement).appendChild(styleEl);
    }

    const isDefLight = isEqualPalette(clean.light, DEFAULT_CUSTOM_THEME.light);
    const isDefDark = isEqualPalette(clean.dark, DEFAULT_CUSTOM_THEME.dark);

    const lightCss = buildModeDeclarations(clean.light, false, isDefLight);
    const darkCss = buildModeDeclarations(clean.dark, isDefDark, false);

    styleEl.textContent =
      ':root:not(.a11y-alto-contraste) {\n' + lightCss + '\n}\n' +
      'html.dark:not(.a11y-alto-contraste) {\n' + darkCss + '\n}\n' +
      'html.dark:not(.a11y-alto-contraste) .tarjeta-login-box,\n' +
      'html.dark:not(.a11y-alto-contraste) .tarjeta-tabla-demo {\n' +
      '  border-color: var(--border-subtle);\n' +
      '}';

    return clean;
  }

  function getCustomTheme() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CUSTOM);
      if (!raw) return sanitizeCustomTheme(DEFAULT_CUSTOM_THEME);
      return sanitizeCustomTheme(JSON.parse(raw));
    } catch (e) {
      return sanitizeCustomTheme(DEFAULT_CUSTOM_THEME);
    }
  }

  function saveCustomTheme(themeObj) {
    const clean = applyCustomTheme(themeObj);
    try {
      localStorage.setItem(STORAGE_KEY_CUSTOM, JSON.stringify(clean));
      return true;
    } catch (e) {
      return false;
    }
  }

  function resetCustomTheme() {
    const clean = sanitizeCustomTheme(DEFAULT_CUSTOM_THEME);
    applyCustomTheme(clean);
    try {
      localStorage.removeItem(STORAGE_KEY_CUSTOM);
    } catch (e) {}
    return clean;
  }

  window.ElPuntoTheme = {
    STORAGE_KEY: STORAGE_KEY_CUSTOM,
    DEFAULT_CUSTOM_THEME: DEFAULT_CUSTOM_THEME,
    THEME_PRESETS: THEME_PRESETS,
    normalizeHex: normalizeHex,
    getCustomTheme: getCustomTheme,
    applyCustomTheme: applyCustomTheme,
    saveCustomTheme: saveCustomTheme,
    resetCustomTheme: resetCustomTheme
  };

  try {
    const savedTheme = localStorage.getItem(STORAGE_KEY_THEME);
    if (savedTheme !== 'light') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    if (localStorage.getItem(STORAGE_KEY_SIDEBAR) === '1') {
      document.documentElement.classList.add('sidebar-colapsado');
    }

    applyCustomTheme(getCustomTheme());
  } catch (e) {}
})();
