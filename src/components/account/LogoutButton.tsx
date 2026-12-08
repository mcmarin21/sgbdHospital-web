import { useState } from "react";
import { actions } from "astro:actions";
import { IconLogout } from "@tabler/icons-react";
import { Button } from "@/components/core/ui/button";

interface Props {
	/** A dónde ir después de cerrar sesión. */
	redirectTo?: string;
}

export default function LogoutButton({ redirectTo = "/account/login" }: Props) {
	const [loading, setLoading] = useState(false);

	async function handleLogout() {
		try {
			await actions.paciente.logout();
		} finally {
			window.location.href = redirectTo;
		}
	}

	return (
		<Button
			type="button"
			variant="ghost"
			size={"icon-lg"}
			disabled={loading}
			onClick={handleLogout}
		>
			<IconLogout className="text-destructive" />
		</Button>
	);
}
