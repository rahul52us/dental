"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import stores from "./store/stores";
import Login from "./(authentication)/login/page";
import Loader from "./component/common/Loader/Loader";
import { Flex } from "@chakra-ui/react";
import { observer } from "mobx-react-lite";
import { AUTH_TOKEN, USER_SESSION_DATA } from "./config/utils/variables";

const Page = observer(() => {
  const router = useRouter();
  const {
    auth: { user, token },
  } = stores;
  const [checking, setChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedToken =
        sessionStorage.getItem(AUTH_TOKEN as string) ||
        localStorage.getItem(AUTH_TOKEN as string);
      const storedUser = sessionStorage.getItem(USER_SESSION_DATA as string);

      if (token || user || (storedToken && storedUser)) {
        setIsAuthenticated(true);
        router.replace("/dashboard");
      } else {
        setIsAuthenticated(false);
      }
      setChecking(false);
    }
  }, [router, token, user]);

  if (checking || isAuthenticated) {
    return (
      <Flex minH="60vh" align="center" justify="center">
        <Loader />
      </Flex>
    );
  }

  return <Login />;
});

export default Page;
