import { defineMiddleware } from "astro:middleware";
import { AUTH_COOKIE, leerToken } from "@/lib/api";
import {
	dentroDe,
	inicioDe,
	LOGIN_EMPLEADO,
	LOGIN_PACIENTE,
	loginDe,
} from "@/lib/sesion";

const AUTH_PAGES = [LOGIN_PACIENTE, "/account/signup", LOGIN_EMPLEADO];
const PROTECTED_PREFIXES = ["/paciente", "/empleado"];

export const onRequest = defineMiddleware((context, next) => {
	const { pathname } = context.url;

	const token = context.cookies.get(AUTH_COOKIE)?.value?.trim();
	let sesion = token ? leerToken(token) : null;

	// Token ilegible o vencido: se borra para no mandar a nadie a una sección con una sesión muerta.
	const vencido = sesion?.exp != null && sesion.exp * 1000 <= Date.now();
	if (token && (!sesion || vencido)) {
		context.cookies.delete(AUTH_COOKIE, { path: "/" });
		sesion = null;
	}

	if (AUTH_PAGES.includes(pathname)) {
		return sesion ? context.redirect(inicioDe(sesion.perfil)) : next();
	}

	if (!PROTECTED_PREFIXES.some((p) => dentroDe(pathname, p))) {
		return next();
	}

	if (!sesion) {
		return context.redirect(loginDe(pathname));
	}

	// Cada perfil solo entra a su sección (/paciente o /empleado/<su sección>).
	const inicio = inicioDe(sesion.perfil);
	if (!dentroDe(pathname, inicio)) {
		return context.redirect(inicio);
	}

	return next();
});
