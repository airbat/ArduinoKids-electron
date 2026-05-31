import { Tooltip } from 'blockly/core';
import { t } from '../i18n';

/** Moitié du délai Blockly par défaut (750 ms). Appliqué via patch Vite sur blockly_compressed.js. */
export const BLOCKLY_TOOLTIP_HOVER_MS = 375;

const UI_CONTROLS = [
  { selector: '.blocklyZoomIn', labelKey: 'ui.zoomIn' },
  { selector: '.blocklyZoomOut', labelKey: 'ui.zoomOut' },
  { selector: '.blocklyZoomReset', labelKey: 'ui.zoomReset' },
  { selector: '.blocklyTrash', labelKey: 'ui.trashcan' },
];

function bindBlocklyTooltip(element, label) {
  if (!element) return;
  element.setAttribute('aria-label', label);
  element.tooltip = label;
  if (element.mouseOverWrapper_) {
    Tooltip.unbindMouseEvents(element);
  }
  Tooltip.bindMouseEvents(element);
}

/**
 * Infobulles Blockly (même style que les blocs) pour zoom et poubelle.
 */
export function applyBlocklyUiTooltips(root, locale = 'fr') {
  if (!root) return;

  UI_CONTROLS.forEach(({ selector, labelKey }) => {
    const element = root.querySelector(selector);
    if (!element) return;
    bindBlocklyTooltip(element, t(locale, labelKey));
  });
}
