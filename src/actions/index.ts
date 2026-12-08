import { paciente } from "@/actions/account/paciente.ts";
import { empleado } from "@/actions/account/empleado.ts";
import { cita } from "@/actions/citas/cita.ts";

export const server = {
    paciente,
    empleado,
    cita,
};
