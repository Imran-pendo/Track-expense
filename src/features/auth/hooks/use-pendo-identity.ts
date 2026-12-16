import { useEffect, useRef } from "react";
import { getSession } from "@/lib/session";
import type { User, Workspace } from "@/types";

/**
 * Keeps the Novus visitor and account in sync with the signed-in user.
 * pendo.initialize runs once in main.tsx, so this only calls identify and clearSession.
 */
export function usePendoIdentity(user: User | null, workspace: Workspace | null): void {
  const identifiedUserId = useRef<string | null>(null);

  useEffect(() => {
    if (!user) {
      // signOut clears the user: reset to a fresh anonymous visitor for the next person.
      if (identifiedUserId.current) {
        pendo.clearSession();
        identifiedUserId.current = null;
      }
      return;
    }

    identifiedUserId.current = user.id;
    pendo.identify({
      visitor: {
        id: user.id,
        full_name: user.displayName,
        username: user.username,
        createdAt: user.createdAt,
        workspaceId: getSession()?.workspaceId,
      },
      ...(workspace
        ? {
            account: {
              id: workspace.id,
              name: workspace.name,
              currency: workspace.currency,
              locale: workspace.locale,
              createdAt: workspace.createdAt,
            },
          }
        : {}),
    });
  }, [user, workspace]);
}
