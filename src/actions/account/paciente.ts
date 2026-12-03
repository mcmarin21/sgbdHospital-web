import { defineAction } from "astro:actions";
import { z } from "astro/zod";
import { RegistroPaciente } from "@/schemas/account/RegistroPaciente";

const API_URL = import.meta.env.API_URL

export const paciente = {
    signup: defineAction({
        input: RegistroPaciente,
        handler: async (input) => {
            try {
                const res = await fetch(`${API_URL}/v1/paciente`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(input),
                });
            } catch {}
        },
    }),
};
