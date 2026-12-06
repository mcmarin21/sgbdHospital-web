import { z } from "astro/zod";

export const Direccion = z.object({
    codigoP: z.string().length(5).regex(/^[0-9]*$/),
    calle: z.string().regex(/^[a-zA-Z0-9ÁÉÍÓÚáéíóúÑñÜü]+(?:\s[a-zA-Z0-9ÁÉÍÓÚáéíóúÑñÜü]+)*$/, "Ingrese un nombre de calle valido"),
    numExt: z.string().max(4),
    numInt: z.string().max(4).optional(),
    localidad: z.string().regex(/^[a-zA-Z0-9ÁÉÍÓÚáéíóúÑñÜü]+(?:\s[a-zA-Z0-9ÁÉÍÓÚáéíóúÑñÜü]+)*$/, "Ingrese un nombre de localidad valido").max(30),
    municipio: z.string().regex(/^[a-zA-Z0-9ÁÉÍÓÚáéíóúÑñÜü]+(?:\s[a-zA-Z0-9ÁÉÍÓÚáéíóúÑñÜü]+)*$/, "Ingrese un nombre de municipio valido").max(20),
    entidadFed: z.string().regex(/^[a-zA-Z0-9ÁÉÍÓÚáéíóúÑñÜü]+(?:\s[a-zA-Z0-9ÁÉÍÓÚáéíóúÑñÜü]+)*$/, "Ingrese un nombre de entidad federativa").max(20),
})
