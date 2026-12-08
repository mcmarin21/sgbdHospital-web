export interface SignupApiResponse {
    error: boolean
    mensaje: string
}

export type LoginData = {
	token?: string
	curp?: string
}

export interface LoginApiResponse {
    error: boolean
    mensaje: string
    data?: LoginData
}

export type SubmitResult<TData = unknown> =
    | { ok: true; mensaje?: string; data?: TData }
    | { ok: false; message: string; fieldErrors?: Record<string, string[] | undefined> }

/** Normalizes an Astro Action response into a SubmitResult for form UIs. */
export function toSubmitResult<TData = unknown>(
    result: {
        data?: { error: boolean; mensaje: string; data?: TData }
        error?: { message?: string }
    },
    fallbackErrorMessage: string
): SubmitResult<TData> {
    if (result.error) {
        return {
            ok: false,
            message: result.error.message || "Error al conectar con el servidor.",
        }
    }

    if (!result.data || result.data.error) {
        return {
            ok: false,
            message: result.data?.mensaje?.trim() || fallbackErrorMessage,
        }
    }

    return {
        ok: true,
        mensaje: result.data.mensaje,
        data: result.data.data,
    }
}
