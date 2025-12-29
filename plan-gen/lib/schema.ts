import { z } from "zod";

export const TaskSchema = z.object({
    id: z.string(),
    title: z.string(),
    outcome: z.string(),
    durationDays: z.number(),
    dependsOn: z.array(z.string()),
    start: z.string().optional(), // YYYY-MM-DD
    end: z.string().optional(),   // YYYY-MM-DD
    subtasks: z.array(z.object({
        title: z.string(),
        doneDefinition: z.string()
    }))
});

export const PhaseSchema = z.object({
    id: z.string(),
    name: z.string(),
    summary: z.string(),
    start: z.string(), // YYYY-MM-DD
    end: z.string(),   // YYYY-MM-DD
    tasks: z.array(TaskSchema)
});

export const PlanSchema = z.object({
    topic: z.string(),
    goal: z.string(),
    assumptions: z.array(z.string()),
    startDate: z.string(),   // YYYY-MM-DD
    deadline: z.string().optional(), // YYYY-MM-DD
    phases: z.array(PhaseSchema),
    milestones: z.array(z.object({
        title: z.string(),
        date: z.string()
    })),
    risks: z.array(z.object({
        risk: z.string(),
        mitigation: z.string()
    })),
});

export const PlanInputSchema = z.object({
    topic: z.string(),
    deadline: z.string().optional(),
    hours: z.number().optional(),
    weeks: z.number().optional(),
    startDate: z.string().optional(),
});

export const PlanDraftSchema = z.object({
    topic: z.string(),
    goal: z.string(),
    assumptions: z.array(z.string()),
    phases: z.array(z.object({
        id: z.string(),
        name: z.string(),
        summary: z.string(),
        tasks: z.array(z.object({
            id: z.string(),
            title: z.string(),
            outcome: z.string(),
            durationDays: z.number(),
            dependsOn: z.array(z.string()),
            subtasks: z.array(z.object({
                title: z.string(),
                doneDefinition: z.string()
            }))
        }))
    })),
    milestones: z.array(z.object({
        title: z.string()
    })),
    risks: z.array(z.object({
        risk: z.string(),
        mitigation: z.string()
    }))
});

export type Task = z.infer<typeof TaskSchema>;
export type Phase = z.infer<typeof PhaseSchema>;
export type Plan = z.infer<typeof PlanSchema>;
export type PlanDraft = z.infer<typeof PlanDraftSchema>;
export type PlanInput = z.infer<typeof PlanInputSchema>;


