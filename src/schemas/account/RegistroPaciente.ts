import { z } from "astro/zod";
import { Direccion } from "../core/Direccion";

export type RegistroPaciente = z.infer<typeof registroPaciente>

export const registroPaciente = z.object({
    curp: z.string("El campo no debe de estar vacío")
        .nonempty("El campo no debe de estar vacío")
        .length(18, "Debe de contener 18 caracteres")
        .regex(/^[A-Z]{4}\d{6}[A-Z]{6}[0-9A-Z]\d$/, "Ingrese un CURP valido"),
    nombre: z.string("El campo no debe de estar vacío")
        .nonempty("El campo no debe de estar vacío")
        .trim()
        .max(50, "El máximo son 50 caracteres. Escribir apellidos en los otros campos")
        .regex(
            /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+(?:\s[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+)*$/,
            "Ingrese un nombre valido"
        ),
    apePat: z.string("El campo no debe de estar vacío")
        .nonempty("El campo no debe de estar vacío")
        .trim()
        .max(50, "El máximo son 50 caracteres")
        .regex(
            /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+(?:\s[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+)*$/,
            "Ingrese un apellido paterno valido"
        ),
    apeMat: z.string("El campo no debe de estar vacio")
        .nonempty("El campo no debe de estar vacio")
        .trim()
        .max(50, "El máximo son 50 caracteres")
        .regex(
            /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+(?:\s[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+)*$/,
            "Ingrese un apellido materno valido"
        ),
    contrasena: z.string(),
    correo: z.email("Ingrese un correo valido"),
    telefono: z.e164("Ingrese un numero de teléfono valido"),
    fNac: z.date("No puede estar vacía la fecha")
        .min(new Date(new Date().getFullYear() - 120, 0), "Ingrese una fecha valida"),
    direccion: Direccion,
});
