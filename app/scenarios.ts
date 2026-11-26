import scenarioFile from "@/lib/scenarios.json";

export type Scenario = {
  id: string;
  title: string;
  transcript: string;
  expectedAction: string;
};

export const SCENARIOS: Scenario[] = scenarioFile;
