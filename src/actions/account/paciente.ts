import { defineAction } from "astro:actions";
import {registroPaciente} from "@/schemas/account/RegistroPaciente";

const API_URL = import.meta.env.API_URL

export const paciente = {
    signup: defineAction({
        input: registroPaciente,
        // handler: async (input) => {
        //     try {
        //         const res = await fetch(`${API_URL}/v1/paciente`, {
        //             method: "POST",
        //             headers: { "Content-Type": "application/json" },
        //             body: JSON.stringify(input),
        //         });
        //         return {
        //             error: res.status != 200,
        //             data: res
        //         }
        //     } catch {}
        // },
        handler: async (input) => {
            try {
                const res = await fetch(`${API_URL}/v1/paciente`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(input),
                });
        
                const rawText = await res.text();
                let parsedData: unknown = rawText;
        
                try {
                    parsedData = rawText ? JSON.parse(rawText) : null;
                } catch {
                    parsedData = rawText;
                }
        
                return {
                    error: !res.ok,
                    status: res.status,
                    data: parsedData,
                };
            } catch (err) {
                return {
                    error: true,
                    status: 500,
                    data: err instanceof Error ? err.message : "Error de red al conectar con el servidor",
                };
            }
        },
    }),
};
