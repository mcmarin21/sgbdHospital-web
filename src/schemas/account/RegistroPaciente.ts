import { z } from "astro/zod";
import { Direccion } from "../core/Direccion";

export const RegistroPaciente = z.object({
    curp: z.string().max(18),
    nombre: z.string().max(50),
    apePat: z.string().max(50),
    apeMat: z.string().max(50),
    contrasena: z.string(),
    correo: z.email(),
    telefono: z.e164(),
    fNac: z.iso.date(),
    direccion: Direccion,
});
