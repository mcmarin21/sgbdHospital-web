import { useState } from "react";
import { actions } from "astro:actions";
import { IconLoader2, IconLogout } from "@tabler/icons-react";
import { Button } from "@/components/core/ui/button";

export default function LogoutButton() {
    const [loading, setLoading] = useState(false);

    async function handleLogout() {
        setLoading(true);
        try {
            await actions.paciente.logout();
        } finally {
            window.location.href = "/account/login";
        }
    }

    return (
        <Button
            type="button"
            variant="destructive"
            disabled={loading}
            onClick={handleLogout}
        >
            {loading ? (
                <IconLoader2 className="size-4 animate-spin" />
            ) : (
                <IconLogout className="size-4" />
            )}
            <span className="hidden sm:inline">Cerrar sesión</span>
        </Button>
    );
}
