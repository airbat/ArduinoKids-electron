import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ExamplePicker from './ExamplePicker';

describe('ExamplePicker — documentation Smart Car', () => {
  afterEach(() => {
    cleanup();
  });

  function openOfficialDocs() {
    const onSelect = vi.fn();
    const onClose = vi.fn();
    render(<ExamplePicker onSelect={onSelect} onClose={onClose} locale="fr" />);
    fireEvent.click(screen.getByRole('button', { name: /Smart Robot Car/i }));
    fireEvent.click(screen.getByRole('button', { name: /Documentation officielle/i }));
    return { onSelect, onClose };
  }

  function openDatasheets() {
    const ctx = openOfficialDocs();
    fireEvent.click(screen.getByRole('button', { name: /Datasheets/i }));
    return ctx;
  }

  it('ouvre un datasheet sans charger de blocs ni fermer le sélecteur', () => {
    const { onSelect, onClose } = openDatasheets();
    fireEvent.click(screen.getByRole('button', { name: /Pièces et noms/i }));

    expect(onSelect).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: /Pièces et noms/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Pièces et noms/i })).toBeInTheDocument();
  });

  it('ouvre le manuel utilisateur FR depuis Manuels', () => {
    const { onSelect, onClose } = openOfficialDocs();
    fireEvent.click(screen.getByRole('button', { name: /Manuels/i }));
    fireEvent.click(screen.getByRole('button', { name: /Manuel utilisateur/i }));

    expect(onSelect).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: /Manuel utilisateur/i })).toBeInTheDocument();
    expect(screen.getByTitle(/Manuel utilisateur/i)).toBeInTheDocument();
  });

  it('ouvre le tutoriel V1 FR depuis le Starter Kit', () => {
    const onSelect = vi.fn();
    const onClose = vi.fn();
    render(<ExamplePicker onSelect={onSelect} onClose={onClose} locale="fr" />);
    fireEvent.click(screen.getByRole('button', { name: /The Most Complete Starter Kit/i }));
    fireEvent.click(screen.getByRole('button', { name: /V1\.0/i }));
    fireEvent.click(screen.getByRole('button', { name: /Documentation officielle/i }));
    fireEvent.click(screen.getByRole('button', { name: /Manuels/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tutoriel V1/i }));

    expect(onSelect).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: /Tutoriel V1/i })).toBeInTheDocument();
    expect(screen.getByTitle(/Tutoriel V1/i)).toBeInTheDocument();
  });

  it('ferme le visualiseur et laisse le set ouvert', () => {
    openDatasheets();
    fireEvent.click(screen.getByRole('button', { name: /Pièces et noms/i }));
    fireEvent.click(screen.getByRole('button', { name: /Fermer le document/i }));

    expect(screen.queryByRole('dialog', { name: /Pièces et noms/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Tableau de câblage/i })).toBeInTheDocument();
  });
});
