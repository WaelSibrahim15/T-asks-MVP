function toDate(s: string) {
    const [y, m, d] = s.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d));
}
function toISODate(d: Date) {
    return d.toISOString().slice(0, 10);
}
function addDays(date: Date, days: number) {
    const d = new Date(date);
    d.setUTCDate(d.getUTCDate() + days);
    return d;
}

type Draft = any;

export function schedulePlan(draft: Draft, startDate: string, deadline?: string) {
    // Flatten tasks
    const allTasks: { task: any; phase: any }[] = [];
    for (const phase of draft.phases) {
        for (const task of phase.tasks) allTasks.push({ task, phase });
    }

    // Build maps
    const taskById = new Map<string, any>();
    for (const { task } of allTasks) taskById.set(task.id, task);

    // Topological sort (Kahn)
    const indeg = new Map<string, number>();
    const adj = new Map<string, string[]>();
    for (const { task } of allTasks) {
        indeg.set(task.id, 0);
        adj.set(task.id, []);
    }
    for (const { task } of allTasks) {
        for (const dep of task.dependsOn || []) {
            if (!taskById.has(dep)) continue; // ignore unknown deps
            indeg.set(task.id, (indeg.get(task.id) || 0) + 1);
            adj.get(dep)!.push(task.id);
        }
    }

    const q: string[] = [];
    for (const [id, v] of indeg.entries()) if (v === 0) q.push(id);

    const order: string[] = [];
    while (q.length) {
        const id = q.shift()!;
        order.push(id);
        for (const nxt of adj.get(id) || []) {
            indeg.set(nxt, (indeg.get(nxt) || 0) - 1);
            if (indeg.get(nxt) === 0) q.push(nxt);
        }
    }

    // If cycle exists, fall back to input order
    const orderedIds = order.length === allTasks.length
        ? order
        : allTasks.map(x => x.task.id);

    // Schedule tasks: earliest start based on deps, but sequential “cursor”
    const start = toDate(startDate);
    const taskStart = new Map<string, Date>();
    const taskEnd = new Map<string, Date>();

    let cursor = start;

    for (const id of orderedIds) {
        const t = taskById.get(id);
        const deps = (t.dependsOn || []).filter((d: string) => taskEnd.has(d));
        let earliest = cursor;

        for (const dep of deps) {
            const depEnd = taskEnd.get(dep)!;
            if (depEnd > earliest) earliest = depEnd;
        }

        const s = earliest;
        const e = addDays(s, t.durationDays);
        taskStart.set(id, s);
        taskEnd.set(id, e);
        cursor = e; // sequential baseline
    }

    // Deadline compression (optional, crude but works)
    if (deadline) {
        const end = taskEnd.get(orderedIds[orderedIds.length - 1])!;
        const hard = toDate(deadline);
        if (end > hard) {
            // scale durations down with floor 1 day
            const total = orderedIds.reduce((sum, id) => sum + taskById.get(id).durationDays, 0);
            const availableDays = Math.max(1, Math.round((hard.getTime() - start.getTime()) / 86400000));
            const scale = availableDays / total;

            for (const id of orderedIds) {
                const t = taskById.get(id);
                t.durationDays = Math.max(1, Math.floor(t.durationDays * scale));
            }

            // re-run scheduling with new durations
            return schedulePlan(draft, startDate, undefined);
        }
    }

    // Assign dates back to phases/tasks
    for (const phase of draft.phases) {
        let pStart: Date | null = null;
        let pEnd: Date | null = null;

        for (const task of phase.tasks) {
            const s = taskStart.get(task.id)!;
            const e = taskEnd.get(task.id)!;
            task.start = toISODate(s);
            task.end = toISODate(e);

            if (!pStart || s < pStart) pStart = s;
            if (!pEnd || e > pEnd) pEnd = e;
        }

        phase.start = toISODate(pStart || start);
        phase.end = toISODate(pEnd || start);
    }

    // Milestones: place at end of phases as a reasonable MVP behavior
    const milestones = (draft.milestones || []).map((m: any, i: number) => {
        const phase = draft.phases[Math.min(i, draft.phases.length - 1)];
        return { title: m.title, date: phase.end };
    });

    return {
        ...draft,
        startDate,
        deadline,
        milestones
    };
}
