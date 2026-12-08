import { paciente } from "@/actions/account/paciente.ts";
import { cita } from "@/actions/citas/cita.ts";
import { agenda } from "@/actions/citas/agenda.ts";

export const server = {
    paciente,
    cita,
    agenda,
};
