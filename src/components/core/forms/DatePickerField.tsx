import type { Matcher } from "react-day-picker"
import type {BaseFieldProps} from "@/components/core/forms/FieldProps.ts";
import {Controller, useFormContext} from "react-hook-form";
import React from "react";
import {Field, FieldDescription, FieldError, FieldLabel} from "@/components/core/ui/field";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/core/ui/popover.tsx";
import { Button } from "@/components/core/ui/button";
import {cn} from "cn";
import { IconCalendar } from "@tabler/icons-react";
import {format} from "date-fns";
import {es} from "date-fns/locale";
import {Calendar} from "@/components/core/ui/calendar.tsx";

export interface DatePickerFieldProps extends BaseFieldProps{
    dateFormat?: string
    disabledDates?: Matcher | Matcher[]
    placeholder?: string
    captionLayout?: "dropdown" | "dropdown-months" | "dropdown-years" | "label"
    startMonth?: Date
    endMonth?: Date
    required?: boolean
}

export function DatePickerField({
                                    name,
                                    label,
                                    description,
                                    className,
                                    hideLabel,
                                    placeholder = "Pick a date",
                                    dateFormat = "PPP",
                                    disabled,
                                    required,
                                    disabledDates,
                                    captionLayout = "dropdown",
                                    startMonth = new Date(new Date().getFullYear() - 10, 0),
                                    endMonth = new Date(new Date().getFullYear(), 11),
                                }: DatePickerFieldProps) {
    const { control } = useFormContext()
    const id = React.useId()
    const [open, setOpen] = React.useState(false)

    return (
        <Controller
            name={name}
            control={control}
            rules={{ required: required ? "Este campo es obligatorio" : false }}
            render={({ field, fieldState }) => {
                const value: Date | undefined = field.value ?? undefined

                return (
                    <Field data-invalid={fieldState.invalid} className={className}>
                        <FieldLabel htmlFor={id} className={hideLabel ? "sr-only" : undefined}>{label}</FieldLabel>
                        <Popover
                            open={open}
                            onOpenChange={(isOpen) => {
                                setOpen(isOpen)
                                if (!isOpen) field.onBlur()
                            }}
                        >
                            <PopoverTrigger
                                render={
                                    <Button
                                        ref={field.ref}
                                        id={id}
                                        variant="outline"
                                        disabled={disabled}
                                        aria-invalid={fieldState.invalid}
                                        className={cn(
                                            "justify-start font-normal",
                                            !value && "text-muted-foreground"
                                        )}
                                    >
                                        <IconCalendar className="size-4" />
                                        {value ? format(value, dateFormat, {
                                            locale: es
                                        }) : <span>{placeholder}</span>}
                                    </Button>
                                }
                            />
                            <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={value}
                                    defaultMonth={value}
                                    captionLayout={captionLayout}
                                    startMonth={startMonth}
                                    endMonth={endMonth}
                                    disabled={disabledDates}
                                    onSelect={(date) => {
                                        field.onChange(date)
                                        setOpen(false)
                                    }}
                                />
                            </PopoverContent>
                        </Popover>
                        {description && <FieldDescription>{description}</FieldDescription>}
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )
            }}
        />
    )
}