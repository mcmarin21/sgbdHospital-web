export function esMenorDeEdad(fNac?: Date | string | null): boolean {
    if (!fNac) return false
    const nacimiento = new Date(fNac)
    if (isNaN(nacimiento.getTime())) return false

    const hoy = new Date()
    let edad = hoy.getFullYear() - nacimiento.getFullYear()
    const m = hoy.getMonth() - nacimiento.getMonth()
    if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) edad--

    return edad < 18
}