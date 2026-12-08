import { useState } from "react";
import { actions } from "astro:actions";
import { IconLogout } from "@tabler/icons-react";
import { Button } from "@/components/core/ui/button";

export default function LogoutButton() {
	const [loading, setLoading] = useState(false);

	async function handleLogout() {
		try {
			await actions.paciente.logout();
		} finally {
			window.location.href = "/account/login";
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
