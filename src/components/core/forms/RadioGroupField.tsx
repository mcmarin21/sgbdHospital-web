import {Controller, useFormContext} from "react-hook-form";
import * as React from "react";
import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldLabel,
    FieldLegend,
    FieldSet
} from "@/components/core/ui/field.tsx";
import {cn} from "cn";
import type {Option, BaseFieldProps} from "@/components/core/forms/FieldProps.ts";
import {RadioGroup, RadioGroupItem} from "@/components/core/ui/radio-group.tsx";

export interface RadioGroupFieldProps extends BaseFieldProps {
    options: Option[]
    orientation?: "vertical" | "horizontal"
}

export function RadioGroupField({
                                    name,
                                    label,
                                    description,
                                    className,
                                    hideLabel,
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
                    <FieldLegend variant="label" className={hideLabel ? "sr-only" : undefined}>{label}</FieldLegend>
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