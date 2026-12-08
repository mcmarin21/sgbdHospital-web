import { z } from "astro/zod";
import { registroPaciente } from "@/schemas/account/RegistroPaciente";

export const loginPaciente = registroPaciente.pick({
    curp: true,
    contrasena: true,
});

export type LoginPaciente = z.infer<typeof loginPaciente>;
