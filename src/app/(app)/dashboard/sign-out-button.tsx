"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    setLoading(true);
    await authClient.signOut();
    // Full page load clears the client router cache, so private pages
    // seen before signing out cannot be shown again from memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- intentional full reload after an auth change
    window.location.assign("/login");
  }

  return (
    <Button variant="secondary" size="sm" loading={loading} onClick={handleSignOut}>
      Sair
    </Button>
  );
}
