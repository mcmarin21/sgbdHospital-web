export type SubmitResult =
    | { ok: true; data: unknown }
    | { ok: false; message: string; fieldErrors?: Record<string, string[] | undefined> }