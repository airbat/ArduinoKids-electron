import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { STORAGE_KEY } from './storage/projects';

vi.mock('./components/BlocklyEditor', () => ({
  default: ({ onCodeChange }) => (
    <button type="button" onClick={() => onCodeChange('void setup() {}\nvoid loop() {}')}>
      Mock Blockly
    </button>
  ),
}));

vi.mock('./components/CodePanel', () => ({
  default: ({ code }) => <pre className="code-content">{code}</pre>,
}));

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    delete window.arduinoKids;
  });

  it('enregistre un projet dans localStorage', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Enregistrer/i }));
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

  it('affiche le code genere dans le panneau', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /Mock Blockly/i })[0]);
    const codeContent = document.querySelector('.code-content');
    expect(codeContent).not.toBeNull();
    expect(codeContent.textContent).toContain('void setup() {}');
  });
});
