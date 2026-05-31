import { useMemo, useState, memo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getMissingBlocks, tutorials } from '../tutorial/tutorials';

function TutorialPanel({ currentXml }) {
  const [stepIndex, setStepIndex] = useState(0);
  const step = tutorials[stepIndex];
  const missingBlocks = useMemo(() => getMissingBlocks(currentXml || '', step), [currentXml, step]);
  const done = missingBlocks.length === 0;

  return (
    <div className="tool-panel tool-panel--tutorial">
      <div className="tutorial-step-header">
        <span className="tutorial-step-badge">
          Étape {stepIndex + 1} / {tutorials.length}
        </span>
        <h4 className="tutorial-step-title">{step.name}</h4>
      </div>

      <div className="tool-panel-logs tutorial-body">
        <p>{step.description}</p>
        <p><strong>Blocs requis :</strong> {step.requiredBlocks.join(', ')}</p>
        <p className={`tutorial-status ${done ? 'is-done' : 'is-pending'}`}>
          {done ? 'Étape terminée' : `Blocs manquants : ${missingBlocks.join(', ')}`}
        </p>
      </div>

      <div className="tool-panel-toolbar">
        <button
          type="button"
          className="btn btn-toggle btn-compact"
          onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          disabled={stepIndex === 0}
        >
          <ChevronLeft size={16} aria-hidden />
          Précédente
        </button>
        <button
          type="button"
          className="btn btn-example btn-compact"
          onClick={() => setStepIndex((i) => Math.min(tutorials.length - 1, i + 1))}
          disabled={stepIndex >= tutorials.length - 1}
        >
          Suivante
          <ChevronRight size={16} aria-hidden />
        </button>
      </div>
    </div>
  );
}

export default memo(TutorialPanel);
