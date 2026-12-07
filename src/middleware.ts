import { defineMiddleware } from "astro:middleware";

const PROTECTED_PREFIXES = ["/paciente", "/empleado"];

function isProtectedRoute(pathname: string): boolean {
    return PROTECTED_PREFIXES.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );
}

export const onRequest = defineMiddleware((context, next) => {
    const { pathname } = context.url;

    if (!isProtectedRoute(pathname)) {
        return next();
    }

    const token = context.cookies.get("auth_token")?.value?.trim();

    if (!token) {
        return context.redirect("/account/login");
    }

    return next();
});
