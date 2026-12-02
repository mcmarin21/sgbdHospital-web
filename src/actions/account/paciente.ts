import { defineAction } from "astro:actions";
import { z } from "astro/zod";

const { API_URL } = import.meta.env.API_URL

export const paciente = {
  signup: defineAction({
    input: z.object({
      curp: z.string().max(18),
      nombre: z.string().max(50),
      apePat: z.string().max(50),
      apeMat: z.string().max(50),
      contrasena: z.string(),
      correo: z.email(),
      telefono: z.e164(),
      fNac: z.iso.date(),
    }),
    handler: async (input) => {
      try {
        const res = await fetch(`${API_URL}/v1/paciente`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        })
      } catch {

      }
    }
  })

}
