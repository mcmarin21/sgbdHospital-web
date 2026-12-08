import { format, parse } from "date-fns";

/** DatePickerField trabaja con Date; el server y la URL, con "yyyy-MM-dd". */
const FORMATO = "yyyy-MM-dd";

/** "yyyy-MM-dd" → Date local (sin corrimiento de zona horaria); "" o null → undefined. */
export const aFecha = (v?: string | null): Date | undefined => (v ? parse(v, FORMATO, new Date()) : undefined);

/** Date → "yyyy-MM-dd"; undefined → "". */
export const aIso = (d?: Date | null): string => (d ? format(d, FORMATO) : "");
