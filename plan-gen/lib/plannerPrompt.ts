export function buildPlannerPrompt(topic: string, availability?: string) {
  return `
You are an expert execution planner.

Create a practical action plan for the topic:
"${topic}"

${availability ? `User availability for this project: ${availability}. Please adjust task durations and complexity realistically based on this availability.` : ""}

Rules:
- Output ONLY valid JSON.
- Use 3–6 phases.
- Each phase must have 3–8 tasks.
- Each task must have:
  - id (unique, short)
  - title
  - outcome (clear measurable)
  - durationDays (integer 1–60)
  - dependsOn (array of task ids; can be empty)
  - subtasks (2–6 items, each has title + doneDefinition)
- Include goal (1 sentence), assumptions (3–6 bullets), risks (3–6), milestones (3–6 titles only).
- Keep it realistic and not generic fluff.

JSON shape:
{
  "topic": "...",
  "goal": "...",
  "assumptions": ["..."],
  "phases": [
    {
      "id": "P1",
      "name": "...",
      "summary": "...",
      "tasks": [
        {
          "id": "T1",
          "title": "...",
          "outcome": "...",
          "durationDays": 3,
          "dependsOn": [],
          "subtasks": [{"title":"...","doneDefinition":"..."}]
        }
      ]
    }
  ],
  "milestones": [{"title":"..."}],
  "risks": [{"risk":"...","mitigation":"..."}]
}
`.trim();
}
