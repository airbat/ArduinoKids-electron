import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SidePanel from './SidePanel';

describe('SidePanel', () => {
  afterEach(() => {
    cleanup();
  });

  it('affiche l’onglet Carte avant Série et Flash', () => {
    render(
      <SidePanel activeTab="board" onTabChange={vi.fn()} onClose={vi.fn()} locale="fr">
        contenu
      </SidePanel>,
    );
    const tabs = screen.getAllByRole('tab').map((tab) => tab.textContent);
    expect(tabs).toEqual(['Code', 'Carte', 'Série', 'Flash', 'Tutoriel']);
    expect(screen.getByRole('tab', { name: 'Carte' })).toHaveAttribute('aria-selected', 'true');
  });
});
