import { z } from "astro/zod";

export const Direccion = z.object({
    codigoP: z.string().max(5),
    calle: z.string(),
    numExt: z.string().max(4),
    localidad: z.string().max(30),
    municipio: z.string().max(20),
    entidadFed: z.string().max(20),
})
