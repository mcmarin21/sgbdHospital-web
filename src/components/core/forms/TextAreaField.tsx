import {Controller, useFormContext} from "react-hook-form";
import * as React from "react";
import {Field, FieldDescription, FieldError, FieldLabel} from "@/components/core/ui/field.tsx";
import type {BaseFieldProps} from "@/components/core/forms/FieldProps";
import {Textarea} from "@/components/core/ui/textarea.tsx";


export interface TextareaFieldProps
    extends BaseFieldProps,
        Omit<React.ComponentProps<typeof Textarea>, "name" | "className"> {}

export function TextareaField({
                                  name,
                                  label,
                                  description,
                                  className,
                                  hideLabel,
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
                    <FieldLabel htmlFor={id} className={hideLabel ? "sr-only" : undefined}>{label}</FieldLabel>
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