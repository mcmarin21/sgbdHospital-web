import type { TablerIcon } from "@tabler/icons-react"
import React from "react";
import type { BaseFieldProps } from "@/components/core/forms/FieldProps";
import { Input } from "@/components/core/ui/input"
import {Controller, useFormContext} from "react-hook-form";
import {Field, FieldDescription, FieldError, FieldLabel} from "@/components/core/ui/field.tsx";
import {cn} from "cn";

export interface TextFieldProps
    extends BaseFieldProps,
        Omit<React.ComponentProps<typeof Input>, "name" | "className"> {
    icon?: TablerIcon
    inputClassName?: string
}

export function TextField({
                              name,
                              label,
                              description,
                              className,
                              hideLabel,
                              icon: Icon,
                              inputClassName,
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
                    <FieldLabel htmlFor={id} className={hideLabel ? "sr-only" : undefined}>{label}</FieldLabel>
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
                            className={cn(Icon && "pl-9", inputClassName)}
                        />
                    </div>
                    {description && <FieldDescription>{description}</FieldDescription>}
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
            )}
        />
    )
}