import OpenAI from "openai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { PlanDraftSchema, PlanInputSchema, PlanSchema } from "@/lib/schema";
import { schedulePlan } from "@/lib/schedule";
import { buildPlannerPrompt } from "@/lib/plannerPrompt";

// --- OpenAI client (server-side only) ---
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// If you want a default model, pick one you have access to.
// (Responses API supports many models; choose based on your org setup.)
const MODEL = "gpt-4o-mini"; // good cost/perf for this kind of structured planning

// --- JSON Schema for Structured Outputs ---
// This schema should match PlanDraftSchema shape (draft has no computed dates).
// Keep it fairly strict, but avoid super-advanced JSON Schema features.
const PlanDraftJsonSchema = {
    name: "plan_draft",
    strict: true,
    schema: {
        type: "object",
        additionalProperties: false,
        properties: {
            topic: { type: "string" },
            goal: { type: "string" },
            assumptions: { type: "array", items: { type: "string" } },
            phases: {
                type: "array",
                minItems: 1,
                items: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                        id: { type: "string" },
                        name: { type: "string" },
                        summary: { type: "string" },
                        tasks: {
                            type: "array",
                            minItems: 1,
                            items: {
                                type: "object",
                                additionalProperties: false,
                                properties: {
                                    id: { type: "string" },
                                    title: { type: "string" },
                                    outcome: { type: "string" },
                                    durationDays: { type: "integer", minimum: 1, maximum: 60 },
                                    dependsOn: { type: "array", items: { type: "string" } },
                                    subtasks: {
                                        type: "array",
                                        minItems: 1,
                                        items: {
                                            type: "object",
                                            additionalProperties: false,
                                            properties: {
                                                title: { type: "string" },
                                                doneDefinition: { type: "string" }
                                            },
                                            required: ["title", "doneDefinition"]
                                        }
                                    }
                                },
                                required: ["id", "title", "outcome", "durationDays", "dependsOn", "subtasks"]
                            }
                        }
                    },
                    required: ["id", "name", "summary", "tasks"]
                }
            },
            milestones: {
                type: "array",
                items: {
                    type: "object",
                    additionalProperties: false,
                    properties: { title: { type: "string" } },
                    required: ["title"]
                }
            },
            risks: {
                type: "array",
                items: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                        risk: { type: "string" },
                        mitigation: { type: "string" }
                    },
                    required: ["risk", "mitigation"]
                }
            }
        },
        required: ["topic", "goal", "assumptions", "phases", "milestones", "risks"]
    }
};

async function generateDraftPlan(topic: string, availability?: string) {
    const prompt = buildPlannerPrompt(topic, availability);

    const resp = await client.chat.completions.create({
        model: MODEL,
        messages: [
            {
                role: "system",
                content: "You generate actionable execution plans. Be practical, not fluffy. Respect the JSON schema strictly."
            },
            { role: "user", content: prompt }
        ],
        response_format: {
            type: "json_schema",
            json_schema: PlanDraftJsonSchema
        }
    });

    const raw = resp.choices[0].message.content;
    if (!raw) throw new Error("No content from OpenAI response.");

    let parsed: unknown;
    try {
        parsed = JSON.parse(raw);
    } catch {
        throw new Error("Failed to parse JSON from model output.");
    }

    return PlanDraftSchema.parse(parsed);
}


export async function POST(req: Request) {
    try {
        const body = await req.json();
        const input = PlanInputSchema.parse(body);

        const startDate = input.startDate ?? new Date().toISOString().slice(0, 10);

        // Construct availability string for the AI
        let availabilityString: string | undefined;
        if (input.hours !== undefined) {
            const weeksCount = (input.weeks ?? 0) + 1;
            availabilityString = `${input.hours} hours over ${weeksCount} week${weeksCount > 1 ? "s" : ""}`;
        }


        // 1) LLM draft (no computed dates)
        const draft = await generateDraftPlan(input.topic, availabilityString);

        // 2) Deterministic scheduling
        const scheduled = schedulePlan(draft, startDate, input.deadline);

        // 3) Validate final shape
        const plan = PlanSchema.parse(scheduled);

        return NextResponse.json(plan);
    } catch (err: any) {
        // Don’t leak internals to client; but do give useful error info.
        return NextResponse.json(
            { error: "PLAN_GENERATION_FAILED", message: err?.message ?? "Unknown error" },
            { status: 400 }
        );
    }
}
