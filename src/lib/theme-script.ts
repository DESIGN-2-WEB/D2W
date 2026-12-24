export const THEME_KEY = 'd2w-theme';

/**
 * Runs in <head> before anything is drawn, so the page never flashes in the wrong theme.
 * Does the same as applyTheme in lib/theme.ts.
 */
export const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem('${THEME_KEY}')}catch(e){}
if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';
document.documentElement.dataset.theme=t})()`;
