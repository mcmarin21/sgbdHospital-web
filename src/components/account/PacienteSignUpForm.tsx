import {
    MultiStepForm,
    FormStep
} from "@/components/core/forms/MultiStepForm"
import type {RegistroPaciente} from "@/schemas/account/RegistroPaciente.ts";
import {registroPaciente} from "@/schemas/account/RegistroPaciente.ts";
import {TextField} from "@/components/core/forms/TextField.tsx";
import {DatePickerField} from "@/components/core/forms/DatePickerField.tsx";
import type {SubmitResult} from "@/lib/submit-form.ts";
import {PhoneField} from "@/components/core/forms/PhoneField.tsx";
import {FieldGroup} from "@/components/core/ui/field.tsx";


const datosPersonales = registroPaciente.pick({
    curp: true,
    nombre: true,
    apePat: true,
    apeMat: true,
    fNac: true,
})

const contacto = registroPaciente.pick({
    telefono: true,
    correo: true,
    direccion: true,
})

const usuario = registroPaciente.pick({
    contrasena: true
})

async function onSubmit(values: RegistroPaciente): Promise<SubmitResult>{
    console.log(values)
    return {
        ok: true,
        data: {}
    };
}

export default function RegistroForm() {
    return (
        <MultiStepForm<RegistroPaciente>
            onSubmit={async (data) => await onSubmit(data)}
            submitLabel="Crear cuenta"
            onSuccess={(res) => console.log("Respuesta de la API:", res)}
        >
            <FormStep
                title={"Datos personales"}
                schema={datosPersonales}
            >
                <TextField
                    required
                    name={"curp"}
                    label={"CURP"}
                />
                <TextField
                    required
                    name={"nombre"}
                    label={"Nombre"}
                />
                <TextField
                    required
                    name={"apePat"}
                    label={"Apellido paterno"}
                />
                <TextField
                    required
                    name={"apeMat"}
                    label={"Apellido materno"}
                />
                <DatePickerField
                    startMonth={ new Date(new Date().getFullYear() - 120, 0) }
                    name={"fNac"}
                    label={"Fecha de naciemiento"}
                />
            </FormStep>
            <FormStep
                title={"Datos de contacto"}
                schema={contacto}
            >
                <PhoneField
                    name={"telefono"}
                    label={"Telefono de contacto"}
                />
                <TextField
                    required
                    type={"email"}
                    name={"correo"}
                    label={"Correo Electronico"}
                />
                <FieldGroup>
                    <FieldGroup className={"flex-row"}>
                        <TextField className={"w-4/6"} name={"direccion.calle"} label={"Calle"} />
                        <TextField className={"w-1/6"} name={"direccion.numExt"} label={"N° Ext."} />
                        <TextField className={"w-1/6"} name={"direccion.numInt"} label={"N° Int."} />
                    </FieldGroup>
                    <FieldGroup className={"flex-row"}>
                        <TextField name={"direccion.localidad"} label={"Localidad"} />
                        <TextField className={"w-1/3"} name={"direccion.codigoP"} label={"Codigo Postal"} />
                    </FieldGroup>
                    <TextField name={"direccion.municipio"} label={"Municipio"} />
                    <TextField name={"direccion.entidadFed"} label={"Entidad Federativa"} />
                </FieldGroup>
            </FormStep>
        </MultiStepForm>
    )
}