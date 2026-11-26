import { SCENARIOS, type Scenario } from "./scenarios";

type ScenarioListProps = {
  isDisabled: boolean;
  onSelect: (scenario: Scenario) => void;
};

export function ScenarioList({ isDisabled, onSelect }: ScenarioListProps) {
  return (
    <div>
      <h2>Scenarios</h2>
      <p className="hint">Typed caller text. Skips speech-to-text, runs the real model and rules.</p>
      {SCENARIOS.map((scenario) => (
        <button
          key={scenario.id}
          type="button"
          className="scenario-button"
          disabled={isDisabled}
          onClick={() => onSelect(scenario)}
        >
          <strong>{scenario.title}</strong>
          <span>{scenario.transcript}</span>
        </button>
      ))}
    </div>
  );
}
