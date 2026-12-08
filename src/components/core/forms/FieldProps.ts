export interface Option {
    label: string
    value: string
    disabled?: boolean
}

export interface BaseFieldProps {
    name: string
    label: string
    description?: string
    className?: string
    disabled?: boolean
    /** Deja la etiqueta solo para lectores de pantalla. */
    hideLabel?: boolean
}