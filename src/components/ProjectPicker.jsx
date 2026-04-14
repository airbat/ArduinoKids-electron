import { Trash2, X } from 'lucide-react';

export default function ProjectPicker({ projects, onSelect, onDelete, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>💾 Mes projets</h2>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="modal-body">
          {projects.length === 0 ? (
            <p className="modal-subtitle">Aucun projet sauvegarde pour le moment.</p>
          ) : (
            <div className="example-grid">
              {projects.map((project) => (
                <div key={project.id} className="example-card example-card--project">
                  <button
                    className="example-select"
                    onClick={() => {
                      onSelect(project);
                      onClose();
                    }}
                  >
                    <div className="example-name">{project.name}</div>
                    <div className="example-desc">
                      Mis a jour: {new Date(project.updatedAt).toLocaleString()}
                    </div>
                  </button>
                  <button
                    className="icon-btn project-delete"
                    onClick={() => onDelete(project.id)}
                    title="Supprimer le projet"
                  >
                    <Trash2 size={14} />
                    <span>Supprimer</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
