import { useState, type ChangeEvent, type FormEvent } from "react"
import { Button } from "@/components/core/ui/button"
import { Input } from "@/components/core/ui/input"
import { Label } from "@/components/core/ui/label"

const API_URL = import.meta.env.PUBLIC_API_URL ?? "http://localhost:8080"

type Campo = {
  name: string
  label: string
  type?: string
  maxLength?: number
}

const camposPaciente: Campo[] = [
  { name: "curp", label: "CURP", maxLength: 18 },
  { name: "nombre", label: "Nombre", maxLength: 50 },
  { name: "apePat", label: "Apellido paterno", maxLength: 50 },
  { name: "apeMat", label: "Apellido materno", maxLength: 50 },
  { name: "contrasena", label: "Contraseña", type: "password", maxLength: 20 },
  { name: "correo", label: "Correo electrónico", type: "email", maxLength: 100 },
  { name: "telefono", label: "Teléfono", type: "tel", maxLength: 15 },
  { name: "fNac", label: "Fecha de nacimiento", type: "date" },
]

const camposDireccion: Campo[] = [
  { name: "codigoP", label: "Código postal", maxLength: 5 },
  { name: "calle", label: "Calle", maxLength: 40 },
  { name: "numExt", label: "Número exterior", maxLength: 4 },
  { name: "localidad", label: "Localidad", maxLength: 30 },
  { name: "municipio", label: "Municipio", maxLength: 20 },
  { name: "entidadFed", label: "Entidad federativa", maxLength: 20 },
]

const tiposSangre = ["a+", "a-", "b+", "b-", "ab+", "ab-", "o+", "o-"]

type Estado = "inactivo" | "enviando" | "ok" | "error"

function Campos({
  campos,
  valores,
  onChange,
}: {
  campos: Campo[]
  valores: Record<string, string>
  onChange: (e: ChangeEvent<HTMLInputElement>) => void
}) {
  return (
    <>
      {campos.map((c) => (
        <div key={c.name} className="grid gap-2">
          <Label htmlFor={c.name}>{c.label}</Label>
          <Input
            id={c.name}
            name={c.name}
            type={c.type ?? "text"}
            maxLength={c.maxLength}
            value={valores[c.name] ?? ""}
            onChange={onChange}
            required
          />
        </div>
      ))}
    </>
  )
}

export default function RegistroPacienteForm() {
  const [paciente, setPaciente] = useState<Record<string, string>>({})
  const [direccion, setDireccion] = useState<Record<string, string>>({})
  const [tipoSangre, setTipoSangre] = useState("")
  const [estado, setEstado] = useState<Estado>("inactivo")

  function cambiarPaciente(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    setPaciente((p) => ({
      ...p,
      [name]: name === "curp" ? value.toUpperCase() : value,
    }))
  }

  function cambiarDireccion(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    setDireccion((d) => ({ ...d, [name]: value }))
  }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setEstado("enviando")
    try {
      const res = await fetch(`${API_URL}/v1/paciente`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...paciente, tipoSangre, direccion }),
      })
      if (!res.ok) throw new Error(String(res.status))
      setEstado("ok")
      setPaciente({})
      setDireccion({})
      setTipoSangre("")
    } catch {
      setEstado("error")
    }
  }

  return (
    <form onSubmit={enviar} className="mx-auto grid max-w-xl gap-4 p-6">
      <h1 className="text-2xl font-semibold">Registro de paciente</h1>

      <Campos
        campos={camposPaciente}
        valores={paciente}
        onChange={cambiarPaciente}
      />

      <div className="grid gap-2">
        <Label htmlFor="tipoSangre">Tipo de sangre</Label>
        <select
          id="tipoSangre"
          value={tipoSangre}
          onChange={(e) => setTipoSangre(e.target.value)}
          required
          className="border-input bg-background h-9 rounded-md border px-3 text-sm"
        >
          <option value="" disabled>
            Selecciona una opción
          </option>
          {tiposSangre.map((t) => (
            <option key={t} value={t}>
              {t.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      <h2 className="mt-2 text-lg font-medium">Dirección</h2>
      <Campos
        campos={camposDireccion}
        valores={direccion}
        onChange={cambiarDireccion}
      />

      <Button type="submit" disabled={estado === "enviando"}>
        {estado === "enviando" ? "Registrando..." : "Registrar paciente"}
      </Button>

      {estado === "ok" && <p>Paciente registrado correctamente.</p>}
      {estado === "error" && (
        <p className="text-destructive">
          No se pudo registrar al paciente. Revisa los datos e inténtalo de
          nuevo.
        </p>
      )}
    </form>
  )
}
