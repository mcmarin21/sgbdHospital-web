import { defineAction } from "astro:actions";
import type {
    LoginApiResponse,
    LoginData,
    SignupApiResponse,
} from "@/lib/submit-form";
import { loginPaciente } from "@/schemas/account/LoginPaciente";
import { registroPaciente } from "@/schemas/account/RegistroPaciente";

const API_URL = import.meta.env.API_URL ?? "http://localhost:8080";

async function postPaciente<TData extends Record<string, unknown>>(
    endpoint: string,
    payload: unknown
): Promise<{ error: boolean; mensaje: string; data?: TData }> {
    try {
        const res = await fetch(`${API_URL}${endpoint}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        const rawText = await res.text();
        let parsed: Record<string, unknown> | null = null;

        if (rawText) {
            try {
                const json = JSON.parse(rawText);
                if (json && typeof json === "object" && !Array.isArray(json)) {
                    parsed = json as Record<string, unknown>;
                }
            } catch {
                parsed = null;
            }
        }

        const hasError = !res.ok || Boolean(parsed?.error);
        const mensaje =
            typeof parsed?.mensaje === "string" && parsed.mensaje.trim()
                ? parsed.mensaje
                : rawText && !parsed
                  ? rawText
                  : hasError
                    ? `Error del servidor (${res.status})`
                    : "";

        const data =
            parsed?.data && typeof parsed.data === "object" && !Array.isArray(parsed.data)
                ? (parsed.data as TData)
                : undefined;

        return {
            error: hasError,
            mensaje,
            ...(data ? { data } : {}),
        };
    } catch (err) {
        return {
            error: true,
            mensaje:
                err instanceof Error
                    ? err.message
                    : "Error de red al conectar con el servidor",
        };
    }
}

export const paciente = {
    signup: defineAction({
        input: registroPaciente,
        handler: async (input): Promise<SignupApiResponse> => {
            const { error, mensaje } = await postPaciente("/v1/paciente", input);
            return { error, mensaje };
        },
    }),
    login: defineAction({
        input: loginPaciente,
        handler: async (input, ctx): Promise<LoginApiResponse> => {
            const res = await postPaciente<LoginData>("/v1/paciente/login", input);

            if (res.error) {
                return {
                    error: true,
                    mensaje: res.mensaje,
                };
            }

            if (!res.data?.token) {
                return {
                    error: true,
                    mensaje:
                        res.mensaje ||
                        "La respuesta del servidor no incluyó el token de sesión.",
                };
            }

            // Set the authentication token as an HTTP-only cookie
            ctx.cookies.set("auth_token", res.data.token, {
                httpOnly: true,
                sameSite: "lax",
                path: "/",
                maxAge: 60 * 60 * 24 * 7, // 7 days
            });

            return {
                error: false,
                mensaje: res.mensaje,
                data: { token: res.data.token },
            };
        },
    }),
    logout: defineAction({
        handler: async (_input, ctx) => {
            ctx.cookies.delete("auth_token", { path: "/" });
            return {
                error: false,
                mensaje: "Sesión cerrada correctamente.",
            };
        },
    }),
};
