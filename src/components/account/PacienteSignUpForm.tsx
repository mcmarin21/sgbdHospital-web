import {
    MultiStepForm,
    FormStep
} from "@/components/core/forms/MultiStepForm"
import type {RegistroPaciente} from "@/schemas/account/RegistroPaciente.ts";
import {registroPaciente, tipoSangre} from "@/schemas/account/RegistroPaciente.ts";
import {TextField} from "@/components/core/forms/TextField.tsx";
import {DatePickerField} from "@/components/core/forms/DatePickerField.tsx";
import type {SubmitResult} from "@/lib/submit-form.ts";
import {toSubmitResult} from "@/lib/submit-form.ts";
import {PhoneField} from "@/components/core/forms/PhoneField.tsx";
import {FieldGroup} from "@/components/core/ui/field.tsx";
import { SelectField } from "@/components/core/forms/SelectField";
import type { Option } from "@/components/core/forms/FieldProps";
import { useFormContext, useWatch } from "react-hook-form";
import { useEffect } from "react";
import { esMenorDeEdad } from "@/lib/utils";
import { buttonVariants } from "@/components/core/ui/button";
import { actions } from "astro:actions";


const datosPersonales = registroPaciente.pick({
    curp: true,
    nombre: true,
    apePat: true,
    apeMat: true,
    fNac: true,
    tipoSangre: true,
    tutor: true
}).superRefine((data, ctx) => {
    if (esMenorDeEdad(data.fNac) && (data.tutor == undefined || data.tutor.length == 0)) {
        ctx.addIssue({
            code: "invalid_type",
            path: ['tutor'],
            message: "Escribe el nombre del tutor del menor",
            expected: "string"
      })
  }
});

const contacto = registroPaciente.pick({
    telefono: true,
    correo: true,
    direccion: true,
})

const usuario = registroPaciente.pick({
    contrasena: true
})

const tipoSangreOptions: Option[] = [
    {
        label: tipoSangre.AP,
        value: tipoSangre.AP
    },
    {
        label: tipoSangre.AN,
        value: tipoSangre.AN
    },
    {
        label: tipoSangre.BP,
        value: tipoSangre.BP
    },
    {
        label: tipoSangre.BN,
        value: tipoSangre.BN
    },
    {
        label: tipoSangre.ABP,
        value: tipoSangre.ABP
    },
    {
        label: tipoSangre.ABN,
        value: tipoSangre.ABN
    },
    {
        label: tipoSangre.OP,
        value: tipoSangre.OP
    },
    {
        label: tipoSangre.ON,
        value: tipoSangre.ON
    },
    {
        label: "Desconocido",
        value: tipoSangre.NA
    }
]


export default function RegistroForm() {
    async function onSubmit(values: RegistroPaciente): Promise<SubmitResult>{
        const res = await actions.paciente.signup(values)
        return toSubmitResult(res, "No se pudo crear la cuenta. Inténtalo de nuevo.");
    }
    return (
        <MultiStepForm<RegistroPaciente>
            onSubmit={async (data) => await onSubmit(data)}
            submitLabel="Crear cuenta"
            onSuccess={() => {
                window.location.assign("/account/login?registered=1");
            }}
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
                <FieldGroup className="flex flex-row">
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
                </FieldGroup>
                <SelectField
                    name="tipoSangre"
                    label="Tipo de Sangre"
                    options={tipoSangreOptions}
                />
                <DatePickerField
                    startMonth={ new Date(new Date().getFullYear() - 120, 0) }
                    name={"fNac"}
                    label={"Fecha de naciemiento"}
                />
                <TutorField />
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
            <FormStep
                title="Creacion de usuario"
                schema={usuario}
            >
                <TextField
                    label="Contraseña"
                    name="contrasena"
                    type="password"
                />
                <span className="text-muted-foreground text-sm">
                    Al crear la cuenta aceptas nuestros
                    <a href="/tos" className={buttonVariants({variant: "link", size:"sm"})}>Terminos de Servicio</a>
                    y
                    <a href="/privacidad" className={buttonVariants({variant: "link", size:"sm"})}>Política de Privacidad</a>
                </span>
            </FormStep>
        </MultiStepForm>
    )
}

function TutorField() {
    const { control, setValue } = useFormContext<RegistroPaciente>()
    const fNac = useWatch({ control, name: "fNac" })
    const menor = esMenorDeEdad(fNac)

    useEffect(() => {
        if (!menor) setValue("tutor", undefined)
    }, [menor, setValue])

    if (!menor) return null

    return (
        <TextField
            required
            name="tutor"
            label="Nombre del tutor"
        />
    )
}