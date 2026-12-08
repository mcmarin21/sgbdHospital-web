import { z } from "astro/zod";
import { Direccion } from "../core/Direccion";
import { esMenorDeEdad } from "@/lib/utils";

export enum tipoSangre {
    AP = "A+",
    AN = "A-",
    BP = "B+",
    BN = "B-",
    ABP = "AB+",
    ABN = "AB-",
    OP = "O+",
    ON = "O-",
    NA = "N/D"
}

export type RegistroPaciente = z.infer<typeof registroPaciente>

export const registroPaciente = z.object({
    curp: z.string("El campo no debe de estar vacío").trim()
        .nonempty("El campo no debe de estar vacío")
        .length(18, "Debe de contener 18 caracteres")
        .regex(/^[A-Z]{4}\d{6}[A-Z]{6}[0-9A-Z]\d$/, "Ingrese un CURP valido"),
    nombre: z.string("El campo no debe de estar vacío").trim()
        .nonempty("El campo no debe de estar vacío")
        .trim()
        .max(50, "El máximo son 50 caracteres. Escribir apellidos en los otros campos")
        .regex(
            /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+(?:\s[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+)*$/,
            "Ingrese un nombre valido"
        ),
    apePat: z.string("El campo no debe de estar vacío").trim()
        .nonempty("El campo no debe de estar vacío")
        .trim()
        .max(50, "El máximo son 50 caracteres")
        .regex(
            /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+(?:\s[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+)*$/,
            "Ingrese un apellido paterno valido"
        ),
    apeMat: z.string("El campo no debe de estar vacio").trim()
        .nonempty("El campo no debe de estar vacio")
        .trim()
        .max(50, "El máximo son 50 caracteres")
        .regex(
            /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+(?:\s[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+)*$/,
            "Ingrese un apellido materno valido"
        ),
    contrasena: z.string().trim()
        .min(8)
        .max(20)
        .regex(/(?:\D*\d){2}.*/, "La contraseña debe tener al menos 2 numeros"),
    correo: z.email("Ingrese un correo valido"),
    telefono: z.e164("Ingrese un numero de teléfono valido"),
    fNac: z.coerce.date("No puede estar vacía la fecha")
        .min(new Date(new Date().getFullYear() - 120, 0), "Ingrese una fecha valida"),
    tipoSangre: z.enum(tipoSangre, "Elija una opcion."),
    tutor: z.string()
        .regex(
            /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+(?:\s[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+)*$/,
            "Ingrese un nombre valido"
        )
        .max(150, "El maximo son 150 caracteres")
        .optional(),
    direccion: Direccion,
})
