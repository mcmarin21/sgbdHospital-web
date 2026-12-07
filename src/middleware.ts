import { defineMiddleware } from "astro:middleware";

const PROTECTED_PREFIXES = ["/paciente", "/empleado"];

function isProtectedRoute(pathname: string): boolean {
	return PROTECTED_PREFIXES.some(
		(prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
	);
}

export const onRequest = defineMiddleware((context, next) => {
	const { pathname } = context.url;

	const token = context.cookies.get("auth_token")?.value?.trim();
	const AUTH_PAGES = ["/account/login", "/account/signup"];
	function isAuthPage(p: string): boolean {
		return AUTH_PAGES.includes(p);
	}

	if (isAuthPage(pathname) && token) {
		return context.redirect("/paciente");
	}

	if (!isProtectedRoute(pathname)) {
		return next();
	}

	if (!token) {
		return context.redirect("/account/login");
	}

	return next();
});
