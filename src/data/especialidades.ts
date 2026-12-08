import {
  IconStethoscope,
  IconVenus,
  IconApple,
  IconEye,
  IconFaceId,
  IconDroplets,
  IconBone,
  type TablerIcon,
} from "@tabler/icons-react";

export interface Especialidad {
  nombre: string;
  descripcion: string;
  icono: TablerIcon;
}

export const especialidades: Especialidad[] = [
  {
    nombre: "Medicina general",
    descripcion: "Valoración integral, diagnóstico oportuno y seguimiento de tu salud en cada etapa.",
    icono: IconStethoscope,
  },
  {
    nombre: "Ginecología",
    descripcion: "Atención a la salud de la mujer: revisiones, control prenatal y prevención.",
    icono: IconVenus,
  },
  {
    nombre: "Nutriología",
    descripcion: "Planes de alimentación personalizados para prevenir y controlar enfermedades.",
    icono: IconApple,
  },
  {
    nombre: "Oftalmología",
    descripcion: "Evaluación de la visión y tratamiento de enfermedades de los ojos.",
    icono: IconEye,
  },
  {
    nombre: "Dermatología",
    descripcion: "Diagnóstico y tratamiento de afecciones de piel, cabello y uñas.",
    icono: IconFaceId,
  },
  {
    nombre: "Nefrología",
    descripcion: "Prevención, control y tratamiento de enfermedades renales.",
    icono: IconDroplets,
  },
  {
    nombre: "Ortopedia",
    descripcion: "Cuidado de huesos, articulaciones y músculos; lesiones y rehabilitación.",
    icono: IconBone,
  }
];
