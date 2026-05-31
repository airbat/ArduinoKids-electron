import { describe, expect, it, vi } from 'vitest';
import { Tooltip } from 'blockly/core';
import { applyBlocklyUiTooltips } from './blocklyUiTooltips';

vi.mock('blockly/core', () => ({
  Tooltip: {
    bindMouseEvents: vi.fn(),
    unbindMouseEvents: vi.fn(),
  },
}));

describe('applyBlocklyUiTooltips', () => {
  it('lie les infobulles Blockly aux controles zoom et poubelle', () => {
    const root = document.createElement('div');
    root.innerHTML = `
      <svg>
        <g class="blocklyZoomIn"></g>
        <g class="blocklyZoomOut"></g>
        <g class="blocklyZoomReset"></g>
        <g class="blocklyTrash"></g>
      </svg>
    `;

    applyBlocklyUiTooltips(root, 'fr');

    const zoomIn = root.querySelector('.blocklyZoomIn');
    expect(zoomIn.getAttribute('aria-label')).toBe('Agrandir');
    expect(zoomIn.tooltip).toBe('Agrandir');
    expect(zoomIn.querySelector('title')).toBeNull();

    const trash = root.querySelector('.blocklyTrash');
    expect(trash.tooltip).toBe('Glisser un bloc ici pour le supprimer');
    expect(Tooltip.unbindMouseEvents).not.toHaveBeenCalled();
    expect(Tooltip.bindMouseEvents).toHaveBeenCalledTimes(4);
  });
});
