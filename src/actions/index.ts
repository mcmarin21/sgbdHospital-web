import { paciente } from "@/actions/account/paciente.ts";
import { perfil } from "@/actions/account/perfil.ts";
import { empleado } from "@/actions/account/empleado.ts";
import { atencion } from "@/actions/empleado/atencion.ts";
import { emergencias } from "@/actions/empleado/emergencias.ts";
import { caja } from "@/actions/empleado/caja.ts";
import { estudios } from "@/actions/empleado/estudios.ts";
import { almacen } from "@/actions/empleado/almacen.ts";
import { cuenta } from "@/actions/empleado/cuenta.ts";
import { ausencias } from "@/actions/empleado/ausencias.ts";
import { admin } from "@/actions/empleado/admin.ts";
import { cita } from "@/actions/citas/cita.ts";
import { agenda } from "@/actions/citas/agenda.ts";

export const server = {
    paciente,
    perfil,
    empleado,
    atencion,
    emergencias,
    caja,
    estudios,
    almacen,
    cuenta,
    ausencias,
    admin,
    cita,
    agenda,
};
