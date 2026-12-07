"use client";

import { useEffect } from "react";
import { currentUser } from "@/lib/apiClient";
import { useSession } from "@/lib/session";


// load session user
function SessionLoader() {
  const { setUser } = useSession();

  useEffect(() => {
    async function loadUser() {
      const user = await currentUser();

      setUser(user);
    }

    loadUser();
  }, [setUser]);

  return null;
}

export default SessionLoader;
