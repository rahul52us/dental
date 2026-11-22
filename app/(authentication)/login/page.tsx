"use client";

import {
  Box,
  Button,
  Checkbox,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  HStack,
  Icon,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Spinner,
  Text,
  VStack,
} from "@chakra-ui/react";
import Link from "next/link";
import React, { useState } from "react";
import {
  RiArrowRightLine,
  RiEyeLine,
  RiEyeOffLine,
  RiHeartPulseLine,
  RiLockPasswordLine,
  RiShieldCheckLine,
  RiMailLine,
  RiUserSmileLine,
  RiTimeLine,
} from "react-icons/ri";
import { FaTooth } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { observer } from "mobx-react-lite";
import stores from "../../store/stores";

const Login = observer(() => {
  const {
    auth: { login, openNotification },
  } = stores;

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    loginType: "code",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const isEmail = formData.loginType === "email";

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleLoginType = (type: "email" | "code") => {
    setFormData((previous) => ({ ...previous, loginType: type }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);

    try {
      const response = await login(formData);
      openNotification({
        title: "Login Successful",
        message: `${response.message}!`,
        type: "success",
        duration: 3000,
      });

      if (response?.data?.userType === "superAdmin") {
        router.push("/dashboard/admins");
      } else {
        router.push("/dashboard");
      }
    } catch (error: any) {
      openNotification({
        title: "Login Failed",
        message:
          error?.message || error?.response?.message || "Invalid credentials",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = {
    h: { base: "40px", md: "48px" },
    bg: "#F8FAFC",
    border: "1.5px solid",
    borderColor: "#E2EBE9",
    borderRadius: "12px",
    color: "#183438",
    fontSize: { base: "xs", md: "sm" },
    fontWeight: "600",
    _hover: { borderColor: "#A5C7C3", bg: "white" },
    _focus: {
      borderColor: "#0D9488",
      bg: "white",
      boxShadow: "0 0 0 3px rgba(13, 148, 136, 0.15)",
    },
    _placeholder: { color: "#94A3B8", fontWeight: "400" },
    sx: {
      "&:-webkit-autofill": {
        WebkitBoxShadow: "0 0 0 100px #F8FAFC inset !important",
        WebkitTextFillColor: "#183438",
        transition: "background-color 5000s ease-in-out 0s",
      },
    },
  };

  return (
    <Flex
      direction="column"
      justify={{ base: "space-between", md: "flex-start" }}
      h={{ base: "100%", md: "auto" }}
      w="100%"
      py={{ base: 1, md: 0 }}
    >
      {/* Header Info */}
      <Box textAlign={{ base: "center", md: "left" }} mb={{ base: 1, md: 5 }}>
        <HStack
          spacing={1.5}
          px={2.5}
          py={0.8}
          rounded="full"
          bg="teal.50"
          border="1px solid"
          borderColor="teal.100"
          w="fit-content"
          mx={{ base: "auto", md: "0" }}
          mb={1.5}
        >
          <Icon as={FaTooth} color="teal.600" boxSize={2.5} />
          <Text
            color="teal.700"
            fontSize="9.5px"
            fontWeight="800"
            letterSpacing="0.8px"
            textTransform="uppercase"
          >
            Practice Portal
          </Text>
        </HStack>
        <Heading
          color="#13383B"
          fontSize={{ base: "21px", sm: "23px", md: "30px" }}
          fontWeight="800"
          letterSpacing="-0.6px"
          lineHeight="1.15"
        >
          Good to see you.
        </Heading>
        <Text
          color="#667C7B"
          fontSize={{ base: "11.5px", md: "13px" }}
          fontWeight="500"
          mt={0.5}
        >
          Sign in to manage appointments, patients, and clinic operations.
        </Text>
      </Box>

      {/* Main Form */}
      <form onSubmit={handleSubmit} style={{ width: "100%" }}>
        <VStack spacing={{ base: 2, sm: 2.5, md: 3.5 }} align="stretch">
          {/* Segmented Tab Switch */}
          <Box
            p="3.5px"
            bg="#EDF4F3"
            border="1px solid"
            borderColor="#E0EBE9"
            rounded="12px"
          >
            <HStack spacing={1}>
              {[
                {
                  value: "code" as const,
                  label: "User code",
                  icon: RiUserSmileLine,
                },
                {
                  value: "email" as const,
                  label: "Email address",
                  icon: RiMailLine,
                },
              ].map(({ value, label, icon }) => {
                const active = formData.loginType === value;

                return (
                  <Button
                    key={value}
                    type="button"
                    flex={1}
                    h={{ base: "34px", md: "38px" }}
                    px={2}
                    rounded="9px"
                    bg={active ? "white" : "transparent"}
                    color={active ? "teal.800" : "#68807F"}
                    fontSize="xs"
                    fontWeight={active ? "700" : "600"}
                    boxShadow={
                      active ? "0 2px 6px rgba(13, 148, 136, 0.12)" : "none"
                    }
                    leftIcon={
                      <Icon
                        as={icon}
                        boxSize={3.5}
                        color={active ? "teal.600" : "inherit"}
                      />
                    }
                    _hover={{
                      bg: active ? "white" : "rgba(255,255,255,0.7)",
                    }}
                    onClick={() => handleLoginType(value)}
                  >
                    {label}
                  </Button>
                );
              })}
            </HStack>
          </Box>

          {/* Username / Code */}
          <FormControl isRequired>
            <FormLabel
              color="#345354"
              fontSize="11.5px"
              fontWeight="700"
              mb={1}
            >
              {isEmail ? "Email address" : "User code"}
            </FormLabel>
            <InputGroup>
              <InputLeftElement
                h={{ base: "40px", md: "48px" }}
                w="40px"
                pointerEvents="none"
              >
                <Icon
                  as={isEmail ? RiMailLine : RiUserSmileLine}
                  boxSize={3.5}
                  color="#0D9488"
                />
              </InputLeftElement>
              <Input
                {...inputStyle}
                type={isEmail ? "email" : "text"}
                name="username"
                autoComplete={isEmail ? "email" : "username"}
                placeholder={
                  isEmail ? "you@yourpractice.com" : "e.g. USR-9042"
                }
                value={formData.username}
                onChange={handleInputChange}
                pl="40px"
                required
              />
            </InputGroup>
          </FormControl>

          {/* Password */}
          <FormControl isRequired>
            <FormLabel
              color="#345354"
              fontSize="11.5px"
              fontWeight="700"
              mb={1}
            >
              Password
            </FormLabel>
            <InputGroup>
              <InputLeftElement
                h={{ base: "40px", md: "48px" }}
                w="40px"
                pointerEvents="none"
              >
                <Icon as={RiLockPasswordLine} boxSize={3.5} color="#0D9488" />
              </InputLeftElement>
              <Input
                {...inputStyle}
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleInputChange}
                pl="40px"
                pr="44px"
                required
              />
              <InputRightElement h={{ base: "40px", md: "48px" }} w="42px">
                <IconButton
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  icon={
                    <Icon
                      as={showPassword ? RiEyeOffLine : RiEyeLine}
                      boxSize={3.5}
                    />
                  }
                  size="xs"
                  variant="ghost"
                  color="#7C9290"
                  rounded="md"
                  _hover={{ color: "#0D9488", bg: "#EAF5F2" }}
                  onClick={() => setShowPassword((previous) => !previous)}
                />
              </InputRightElement>
            </InputGroup>
          </FormControl>

          {/* Remember me & Forgot Password on a single unified row */}
          <Flex justify="space-between" align="center" pt={0.5}>
            <Checkbox
              colorScheme="teal"
              size="sm"
              iconColor="white"
            >
              <Text color="#718483" fontSize="11px" fontWeight="500">
                Remember me
              </Text>
            </Checkbox>
            <Link href="/forgot-password">
              <Text
                color="#0D9488"
                fontSize="11px"
                fontWeight="700"
                _hover={{ color: "#0F766E", textDecoration: "underline" }}
              >
                Forgot password?
              </Text>
            </Link>
          </Flex>

          {/* Submit Button */}
          <Button
            type="submit"
            h={{ base: "42px", md: "48px" }}
            mt={0.5}
            rounded="12px"
            bgGradient="linear(to-r, #0D9488, #14B8A6)"
            color="white"
            fontSize={{ base: "xs", md: "sm" }}
            fontWeight="800"
            letterSpacing="0.2px"
            boxShadow="0 6px 18px rgba(13, 148, 136, 0.25)"
            isDisabled={!formData.username || !formData.password || isLoading}
            rightIcon={
              !isLoading ? <Icon as={RiArrowRightLine} boxSize={3.5} /> : undefined
            }
            _hover={{
              bgGradient: "linear(to-r, #0F766E, #0D9488)",
              transform: "translateY(-1px)",
              boxShadow: "0 10px 22px rgba(13, 148, 136, 0.32)",
            }}
            _active={{ transform: "translateY(0)" }}
            _disabled={{
              opacity: 0.6,
              cursor: "not-allowed",
              boxShadow: "none",
              _hover: { transform: "none", boxShadow: "none" },
            }}
            transition="all 180ms ease"
          >
            {isLoading ? <Spinner size="xs" color="white" /> : "Sign in to portal"}
          </Button>
        </VStack>
      </form>

      {/* Footer Group (Security Badges + Support Box) */}
      <VStack spacing={1.5} align="stretch" mt={{ base: 2, md: 4 }}>
        {/* Security & Sync Badges */}
        <Flex
          justify="center"
          align="center"
          wrap="wrap"
          gap={2.5}
          pt={1.5}
          pb={0.5}
          borderTop="1px solid"
          borderColor="#EDF3F1"
        >
          <HStack spacing={1}>
            <Icon as={RiShieldCheckLine} color="#0D9488" boxSize={3} />
            <Text fontSize="10.5px" fontWeight="700" color="#64748B">
              256-Bit Encrypted
            </Text>
          </HStack>
          <Box w="3px" h="3px" rounded="full" bg="#CBD5E1" />
          <HStack spacing={1}>
            <Icon as={RiHeartPulseLine} color="#0D9488" boxSize={3} />
            <Text fontSize="10.5px" fontWeight="700" color="#64748B">
              HIPAA Compliant
            </Text>
          </HStack>
          <Box w="3px" h="3px" rounded="full" bg="#CBD5E1" />
          <HStack spacing={1}>
            <Icon as={RiTimeLine} color="#0D9488" boxSize={3} />
            <Text fontSize="10.5px" fontWeight="700" color="#64748B">
              Live Sync
            </Text>
          </HStack>
        </Flex>

        {/* Support Box */}
        <Box
          py={1.5}
          px={3}
          rounded="10px"
          bg="#F2F8F7"
          border="1px solid"
          borderColor="#DFEFEA"
          textAlign="center"
        >
          <Text fontSize="10.5px" color="#556E6D" fontWeight="500">
            Need help signing in?{" "}
            <Text
              as="span"
              color="#0D9488"
              fontWeight="700"
              cursor="pointer"
              _hover={{ textDecoration: "underline" }}
            >
              Contact Clinic Support
            </Text>
          </Text>
        </Box>
      </VStack>
    </Flex>
  );
});

export default Login;
