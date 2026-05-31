import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { STORAGE_KEY } from './storage/projects';

vi.mock('./components/BlocklyEditor', () => ({
  default: ({ onCodeChange, workspaceResetKey }) => (
    <div>
      <button type="button" onClick={() => onCodeChange('void setup() {}\nvoid loop() {}')}>
        Mock Blockly
      </button>
      <span data-testid="workspace-reset-key">{workspaceResetKey}</span>
    </div>
  ),
}));

vi.mock('./components/CodePanel', () => ({
  default: ({ code }) => <pre className="code-content">{code}</pre>,
}));

describe('App', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    localStorage.clear();
    delete window.arduinoKids;
  });

  it('enregistre un projet dans localStorage', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Fichier/i }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Enregistrer/i }));
    const input = await screen.findByPlaceholderText('Mon projet Arduino');
    fireEvent.change(input, { target: { value: 'Projet test' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirmer' }));
    await waitFor(() => {
      expect(localStorage.getItem(STORAGE_KEY)).toContain('Projet test');
    });
  });

  it('ouvre la fenetre des exemples', () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /Exemples/i })[0]);
    expect(screen.getByText(/Choisir un exemple/i)).toBeInTheDocument();
  });

  it('efface les blocs apres confirmation', async () => {
    render(<App />);
    fireEvent.click(screen.getByLabelText('Effacer tous les blocs'));
    fireEvent.click(await screen.findByLabelText('Confirmer'));
    await waitFor(() => {
      expect(screen.getByTestId('workspace-reset-key').textContent).toBe('1');
    });
  });

  it('affiche le code genere dans le panneau', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /Mock Blockly/i })[0]);
    const codeContent = document.querySelector('.code-content');
    expect(codeContent).not.toBeNull();
    expect(codeContent.textContent).toContain('void setup() {}');
  });
});
