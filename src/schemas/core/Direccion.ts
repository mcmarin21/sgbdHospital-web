import { z } from "astro/zod";

export const Direccion = z.object({
    codigoP: z.string().length(5).regex(/^[0-9]*$/),
    calle: z.string(),
    numExt: z.string().max(4),
    numInt: z.string().max(4).optional(),
    localidad: z.string().max(30),
    municipio: z.string().max(20),
    entidadFed: z.string().max(20),
})
