import { useMemo, useState, memo } from 'react';
import { getMissingBlocks, tutorials } from '../tutorial/tutorials';

function TutorialPanel({ currentXml }) {
  const [stepIndex, setStepIndex] = useState(0);
  const step = tutorials[stepIndex];
  const missingBlocks = useMemo(() => getMissingBlocks(currentXml || '', step), [currentXml, step]);
  const done = missingBlocks.length === 0;

  return (
    <div className="serial-panel">
      <h3>Mode tutoriel</h3>
      <div className="serial-logs">
        <div><strong>Etape:</strong> {step.name}</div>
        <div>{step.description}</div>
        <div><strong>Blocs requis:</strong> {step.requiredBlocks.join(', ')}</div>
        <div>
          <strong>Statut:</strong> {done ? '✅ Termine' : `❌ Manquant: ${missingBlocks.join(', ')}`}
        </div>
      </div>
      <div className="serial-toolbar">
        <button
          className="btn btn-toggle"
          onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          disabled={stepIndex === 0}
        >
          Etape precedente
        </button>
        <button
          className="btn btn-example"
          onClick={() => setStepIndex((i) => Math.min(tutorials.length - 1, i + 1))}
          disabled={stepIndex >= tutorials.length - 1}
        >
          Etape suivante
        </button>
      </div>
    </div>
  );
}

export default memo(TutorialPanel);
