import * as React from "react"
import { Controller, useFormContext } from "react-hook-form"
import type { Icon as TablerIcon } from "@tabler/icons-react"

import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldLabel,
    FieldLegend,
    FieldSet,
} from "@/components/core/ui/field"
import { Input } from "@/components/core/ui/input"
import { Textarea } from "@/components/core/ui/textarea"
import { Checkbox } from "@/components/core/ui/checkbox"
import { Switch } from "@/components/core/ui/switch"
import { RadioGroup, RadioGroupItem } from "@/components/core/ui/radio-group"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/core/ui/select"
import { cn } from "cn"

export interface Option {
    label: string
    value: string
}

interface BaseFieldProps {
    name: string
    label: string
    description?: string
    className?: string
    disabled?: boolean
}

/* --------------------------------- Texto --------------------------------- */

export interface TextFieldProps
    extends BaseFieldProps,
        Omit<React.ComponentProps<typeof Input>, "name" | "className"> {
    icon?: TablerIcon
}

export function TextField({
                              name,
                              label,
                              description,
                              className,
                              icon: Icon,
                              type = "text",
                              ...inputProps
                          }: TextFieldProps) {
    const { control } = useFormContext()
    const id = React.useId()

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className={className}>
                    <FieldLabel htmlFor={id}>{label}</FieldLabel>
                    <div className="relative">
                        {Icon && (
                            <Icon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                        )}
                        <Input
                            type={type}
                            {...inputProps}
                            {...field}
                            id={id}
                            value={field.value ?? ""}
                            onChange={(e) =>
                                field.onChange(
                                    type === "number"
                                        ? e.target.value === ""
                                            ? undefined
                                            : e.target.valueAsNumber
                                        : e.target.value
                                )
                            }
                            aria-invalid={fieldState.invalid}
                            className={cn(Icon && "pl-9")}
                        />
                    </div>
                    {description && <FieldDescription>{description}</FieldDescription>}
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
            )}
        />
    )
}

/* ------------------------------- Textarea -------------------------------- */

export interface TextareaFieldProps
    extends BaseFieldProps,
        Omit<React.ComponentProps<typeof Textarea>, "name" | "className"> {}

export function TextareaField({
                                  name,
                                  label,
                                  description,
                                  className,
                                  ...textareaProps
                              }: TextareaFieldProps) {
    const { control } = useFormContext()
    const id = React.useId()

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className={className}>
                    <FieldLabel htmlFor={id}>{label}</FieldLabel>
                    <Textarea
                        {...textareaProps}
                        {...field}
                        id={id}
                        value={field.value ?? ""}
                        aria-invalid={fieldState.invalid}
                    />
                    {description && <FieldDescription>{description}</FieldDescription>}
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
            )}
        />
    )
}

/* -------------------------------- Select --------------------------------- */

export interface SelectFieldProps extends BaseFieldProps {
    options: Option[]
    placeholder?: string
}

export function SelectField({
                                name,
                                label,
                                description,
                                className,
                                options,
                                placeholder = "Selecciona una opción",
                                disabled,
                            }: SelectFieldProps) {
    const { control } = useFormContext()
    const id = React.useId()

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className={className}>
                    <FieldLabel htmlFor={id}>{label}</FieldLabel>
                    <Select
                        name={field.name}
                        value={field.value ?? ""}
                        onValueChange={field.onChange}
                        disabled={disabled}
                    >
                        <SelectTrigger
                            id={id}
                            ref={field.ref}
                            onBlur={field.onBlur}
                            aria-invalid={fieldState.invalid}
                            className="w-full"
                        >
                            <SelectValue placeholder={placeholder} />
                        </SelectTrigger>
                        <SelectContent>
                            {options.map((o) => (
                                <SelectItem key={o.value} value={o.value}>
                                    {o.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {description && <FieldDescription>{description}</FieldDescription>}
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
            )}
        />
    )
}

/* ------------------------------ RadioGroup ------------------------------- */

export interface RadioGroupFieldProps extends BaseFieldProps {
    options: Option[]
    orientation?: "vertical" | "horizontal"
}

export function RadioGroupField({
                                    name,
                                    label,
                                    description,
                                    className,
                                    options,
                                    disabled,
                                    orientation = "vertical",
                                }: RadioGroupFieldProps) {
    const { control } = useFormContext()
    const id = React.useId()

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <FieldSet data-invalid={fieldState.invalid} className={className}>
                    <FieldLegend variant="label">{label}</FieldLegend>
                    {description && <FieldDescription>{description}</FieldDescription>}
                    <RadioGroup
                        name={field.name}
                        value={field.value ?? ""}
                        onValueChange={field.onChange}
                        disabled={disabled}
                        aria-invalid={fieldState.invalid}
                        className={cn(orientation === "horizontal" && "flex flex-wrap gap-6")}
                    >
                        {options.map((o) => (
                            <Field
                                key={o.value}
                                orientation="horizontal"
                                data-invalid={fieldState.invalid}
                                className="w-auto"
                            >
                                <RadioGroupItem
                                    value={o.value}
                                    id={`${id}-${o.value}`}
                                    aria-invalid={fieldState.invalid}
                                />
                                <FieldLabel htmlFor={`${id}-${o.value}`} className="font-normal">
                                    {o.label}
                                </FieldLabel>
                            </Field>
                        ))}
                    </RadioGroup>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </FieldSet>
            )}
        />
    )
}

/* ------------------------------- Checkbox -------------------------------- */

export function CheckboxField({
                                  name,
                                  label,
                                  description,
                                  className,
                                  disabled,
                              }: BaseFieldProps) {
    const { control } = useFormContext()
    const id = React.useId()

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <Field
                    orientation="horizontal"
                    data-invalid={fieldState.invalid}
                    className={className}
                >
                    <Checkbox
                        id={id}
                        name={field.name}
                        ref={field.ref}
                        checked={!!field.value}
                        onCheckedChange={(v) => field.onChange(v)}
                        onBlur={field.onBlur}
                        disabled={disabled}
                        aria-invalid={fieldState.invalid}
                    />
                    <FieldContent>
                        <FieldLabel htmlFor={id} className="font-normal">
                            {label}
                        </FieldLabel>
                        {description && <FieldDescription>{description}</FieldDescription>}
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </FieldContent>
                </Field>
            )}
        />
    )
}

/* -------------------------------- Switch --------------------------------- */

export function SwitchField({
                                name,
                                label,
                                description,
                                className,
                                disabled,
                            }: BaseFieldProps) {
    const { control } = useFormContext()
    const id = React.useId()

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <Field
                    orientation="horizontal"
                    data-invalid={fieldState.invalid}
                    className={cn("rounded-lg border p-4", className)}
                >
                    <FieldContent>
                        <FieldLabel htmlFor={id}>{label}</FieldLabel>
                        {description && <FieldDescription>{description}</FieldDescription>}
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </FieldContent>
                    <Switch
                        id={id}
                        name={field.name}
                        ref={field.ref}
                        checked={!!field.value}
                        onCheckedChange={field.onChange}
                        onBlur={field.onBlur}
                        disabled={disabled}
                        aria-invalid={fieldState.invalid}
                    />
                </Field>
            )}
        />
    )
}
