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
import { motion, AnimatePresence } from "framer-motion";
import {
  RiArrowRightLine,
  RiCheckLine,
  RiEyeLine,
  RiEyeOffLine,
  RiLockPasswordLine,
  RiMailLine,
  RiSparklingFill,
  RiUserSmileLine,
} from "react-icons/ri";
import { useRouter } from "next/navigation";
import { observer } from "mobx-react-lite";
import stores from "../../store/stores";

const MotionBox = motion(Box);
const MotionFlex = motion(Flex);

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
  const [focusedField, setFocusedField] = useState<"username" | "password" | null>(
    null
  );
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

  const isFormReady = Boolean(formData.username && formData.password);

  const inputStyle = {
    h: { base: "48px", sm: "50px", md: "52px" },
    bg: "#F8FAFC",
    border: "1.5px solid",
    borderColor: "#E2E8F0",
    borderRadius: "15px",
    color: "#0B1F2A",
    fontSize: { base: "15px", md: "14.5px" },
    fontWeight: "600",
    transition: "all 200ms cubic-bezier(0.22, 1, 0.36, 1)",
    _hover: { borderColor: "#99F6E4", bg: "white" },
    _focus: {
      borderColor: "#0D9488",
      bg: "white",
      boxShadow:
        "0 0 0 3.5px rgba(13, 148, 136, 0.12), 0 6px 16px -6px rgba(13, 148, 136, 0.22)",
    },
    _placeholder: { color: "#94A3B8", fontWeight: "400" },
    sx: {
      "&:-webkit-autofill": {
        WebkitBoxShadow: "0 0 0 100px #F8FAFC inset !important",
        WebkitTextFillColor: "#0B1F2A",
        transition: "background-color 5000s ease-in-out 0s",
      },
    },
  };

  return (
    <MotionFlex
      direction="column"
      justify={{ base: "space-between", md: "flex-start" }}
      h={{ base: "100%", md: "auto" }}
      w="100%"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Creative Accent & Typography Header */}
      <MotionBox
        textAlign={{ base: "center", md: "left" }}
        mb={{ base: 2, sm: 3, md: 6 }}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.04 }}
      >
        <HStack
          spacing={1.5}
          display="inline-flex"
          px={3}
          py={0.5}
          mb={1.5}
          rounded="full"
          bgGradient="linear(to-r, #F0FDFA, #E6F7F5)"
          border="1px solid"
          borderColor="#CCFBF1"
        >
          <MotionBox
            w="6px"
            h="6px"
            rounded="full"
            bg="#10B981"
            animate={{ scale: [1, 1.35, 1], opacity: [0.85, 1, 0.85] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          />
          <Text
            color="#0F766E"
            fontSize="9.5px"
            fontWeight="800"
            letterSpacing="0.9px"
            textTransform="uppercase"
          >
            Clinic Portal
          </Text>
          <Icon as={RiSparklingFill} color="#0D9488" boxSize={2.5} />
        </HStack>

        <Heading
          color="#0B1F2A"
          fontSize={{ base: "24px", sm: "26px", md: "30px" }}
          fontWeight="800"
          letterSpacing="-0.7px"
          lineHeight="1.15"
        >
          Welcome{" "}
          <Text
            as="span"
            bgGradient="linear(135deg, #0D9488 0%, #14B8A6 100%)"
            bgClip="text"
          >
            Back
          </Text>
        </Heading>
        <Text
          color="#64748B"
          fontSize={{ base: "13px", sm: "13.5px", md: "14px" }}
          fontWeight="400"
          mt={1}
        >
          Your practice, patients & schedule in one place
        </Text>
      </MotionBox>

      {/* Main Form */}
      <form onSubmit={handleSubmit} style={{ width: "100%" }}>
        <VStack spacing={{ base: 3.5, sm: 4, md: 4.5 }} align="stretch">
          {/* Sculpted Animated Mode Selector */}
          <MotionBox
            p="4px"
            bg="#F0F7F7"
            border="1px solid"
            borderColor="#D9ECEB"
            rounded="16px"
            position="relative"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
          >
            <HStack spacing={1} position="relative">
              {[
                {
                  value: "code" as const,
                  label: "User Code",
                  icon: RiUserSmileLine,
                },
                {
                  value: "email" as const,
                  label: "Email Address",
                  icon: RiMailLine,
                },
              ].map(({ value, label, icon }) => {
                const active = formData.loginType === value;

                return (
                  <Button
                    key={value}
                    type="button"
                    flex={1}
                    h={{ base: "40px", sm: "42px", md: "44px" }}
                    px={2.5}
                    rounded="12px"
                    bg="transparent"
                    color={active ? "#0B1F2A" : "#64748B"}
                    fontSize="13px"
                    fontWeight={active ? "700" : "500"}
                    position="relative"
                    zIndex={1}
                    leftIcon={
                      <Icon
                        as={icon}
                        boxSize={4}
                        color={active ? "#0D9488" : "#94A3B8"}
                        transition="color 180ms ease"
                      />
                    }
                    _hover={{ bg: "transparent", color: "#0B1F2A" }}
                    _active={{ transform: "none" }}
                    onClick={() => handleLoginType(value)}
                  >
                    {active && (
                      <MotionBox
                        layoutId="loginTypeActivePill"
                        position="absolute"
                        inset={0}
                        bgGradient="linear(to-b, #FFFFFF, #F7FEFD)"
                        border="1px solid"
                        borderColor="rgba(13, 148, 136, 0.18)"
                        rounded="12px"
                        boxShadow="0 4px 12px -2px rgba(13, 148, 136, 0.16), 0 1px 2px rgba(11, 31, 42, 0.04)"
                        zIndex={-1}
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                      />
                    )}
                    {label}
                  </Button>
                );
              })}
            </HStack>
          </MotionBox>

          {/* Username / Email Field */}
          <MotionBox
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.12 }}
          >
            <FormControl>
              <Flex justify="space-between" align="center" mb={1.5}>
                <FormLabel
                  color={focusedField === "username" ? "#0D9488" : "#1E293B"}
                  fontSize="12.5px"
                  fontWeight="700"
                  letterSpacing="0.2px"
                  mb={0}
                  transition="color 180ms ease"
                >
                  {isEmail ? "Email Address" : "User Code"}
                </FormLabel>
                <AnimatePresence>
                  {formData.username.trim().length > 0 && (
                    <MotionBox
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.18 }}
                    >
                      <HStack
                        spacing={1}
                        px={2}
                        py={0.2}
                        rounded="full"
                        bg="#F0FDFA"
                        color="#0D9488"
                      >
                        <Icon as={RiCheckLine} boxSize={3} />
                        <Text fontSize="10px" fontWeight="700">
                          Ready
                        </Text>
                      </HStack>
                    </MotionBox>
                  )}
                </AnimatePresence>
              </Flex>

              <InputGroup>
                <InputLeftElement
                  h={{ base: "48px", sm: "50px", md: "52px" }}
                  w="50px"
                  pointerEvents="none"
                >
                  <Flex
                    w="32px"
                    h="32px"
                    rounded="10px"
                    bgGradient={
                      focusedField === "username"
                        ? "linear(135deg, #0D9488 0%, #14B8A6 100%)"
                        : "linear(135deg, #F0FDFA 0%, #E6F7F5 100%)"
                    }
                    color={focusedField === "username" ? "white" : "#0D9488"}
                    boxShadow={
                      focusedField === "username"
                        ? "0 4px 10px rgba(13, 148, 136, 0.3)"
                        : "none"
                    }
                    align="center"
                    justify="center"
                    transition="all 200ms ease"
                  >
                    <Icon
                      as={isEmail ? RiMailLine : RiUserSmileLine}
                      boxSize={4}
                    />
                  </Flex>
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
                  onFocus={() => setFocusedField("username")}
                  onBlur={() => setFocusedField(null)}
                  pl="52px"
                  required
                />
              </InputGroup>
            </FormControl>
          </MotionBox>

          {/* Password Field */}
          <MotionBox
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.16 }}
          >
            <FormControl>
              <FormLabel
                color={focusedField === "password" ? "#0D9488" : "#1E293B"}
                fontSize="12.5px"
                fontWeight="700"
                letterSpacing="0.2px"
                mb={1.5}
                transition="color 180ms ease"
              >
                Password
              </FormLabel>
              <InputGroup>
                <InputLeftElement
                  h={{ base: "48px", sm: "50px", md: "52px" }}
                  w="50px"
                  pointerEvents="none"
                >
                  <Flex
                    w="32px"
                    h="32px"
                    rounded="10px"
                    bgGradient={
                      focusedField === "password"
                        ? "linear(135deg, #0D9488 0%, #14B8A6 100%)"
                        : "linear(135deg, #F0FDFA 0%, #E6F7F5 100%)"
                    }
                    color={focusedField === "password" ? "white" : "#0D9488"}
                    boxShadow={
                      focusedField === "password"
                        ? "0 4px 10px rgba(13, 148, 136, 0.3)"
                        : "none"
                    }
                    align="center"
                    justify="center"
                    transition="all 200ms ease"
                  >
                    <Icon as={RiLockPasswordLine} boxSize={4} />
                  </Flex>
                </InputLeftElement>
                <Input
                  {...inputStyle}
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleInputChange}
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                  pl="52px"
                  pr="48px"
                  required
                />
                <InputRightElement
                  h={{ base: "48px", sm: "50px", md: "52px" }}
                  w="48px"
                >
                  <IconButton
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    icon={
                      <Icon
                        as={showPassword ? RiEyeOffLine : RiEyeLine}
                        boxSize={4}
                      />
                    }
                    minW="40px"
                    h="40px"
                    variant="ghost"
                    color="#64748B"
                    rounded="10px"
                    _hover={{ color: "#0D9488", bg: "#F0FDFA" }}
                    onClick={() => setShowPassword((previous) => !previous)}
                  />
                </InputRightElement>
              </InputGroup>
            </FormControl>
          </MotionBox>

          {/* Remember Me & Forgot Password */}
          <MotionBox
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.2 }}
          >
            <Flex justify="space-between" align="center" minH="32px">
              <Checkbox colorScheme="teal" size="md" iconColor="white">
                <Text color="#475569" fontSize="13px" fontWeight="500">
                  Remember me
                </Text>
              </Checkbox>
              <Link href="/forgot-password">
                <Text
                  color="#0D9488"
                  fontSize="13px"
                  fontWeight="600"
                  px={2.5}
                  py={1}
                  rounded="full"
                  transition="all 160ms ease"
                  _hover={{
                    color: "#0F766E",
                    bg: "#F0FDFA",
                  }}
                >
                  Forgot password?
                </Text>
              </Link>
            </Flex>
          </MotionBox>

          {/* Premium Sign In Button with Subtle Light Sheen */}
          <MotionBox
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.24 }}
            whileHover={isFormReady && !isLoading ? { y: -1 } : undefined}
            whileTap={isFormReady && !isLoading ? { scale: 0.985 } : undefined}
            pt={1}
          >
            <Button
              type="submit"
              role="group"
              w="100%"
              h={{ base: "52px", sm: "54px", md: "54px" }}
              rounded="16px"
              bgGradient="linear(135deg, #0D9488 0%, #0F766E 55%, #0B4F54 100%)"
              color="white"
              fontSize="15px"
              fontWeight="700"
              letterSpacing="0.2px"
              position="relative"
              overflow="hidden"
              boxShadow="0 12px 26px -6px rgba(13, 148, 136, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.22)"
              isDisabled={!isFormReady || isLoading}
              _hover={{
                bgGradient:
                  "linear(135deg, #0F766E 0%, #115E59 60%, #083D42 100%)",
                boxShadow:
                  "0 16px 32px -6px rgba(13, 148, 136, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.26)",
              }}
              _active={{ transform: "none" }}
              _disabled={{
                opacity: 0.55,
                cursor: "not-allowed",
                boxShadow: "none",
                _hover: {
                  bgGradient:
                    "linear(135deg, #0D9488 0%, #0F766E 55%, #0B4F54 100%)",
                  boxShadow: "none",
                },
              }}
              transition="all 200ms ease"
            >
              {isFormReady && !isLoading && (
                <MotionBox
                  position="absolute"
                  top={0}
                  bottom={0}
                  w="40%"
                  bgGradient="linear(to-r, transparent, rgba(255,255,255,0.22), transparent)"
                  transform="skewX(-20deg)"
                  pointerEvents="none"
                  animate={{ left: ["-50%", "150%"] }}
                  transition={{
                    duration: 2.6,
                    repeat: Infinity,
                    repeatDelay: 2.4,
                    ease: "easeInOut",
                  }}
                />
              )}
              {isLoading ? (
                <Spinner size="sm" color="white" />
              ) : (
                <HStack
                  spacing={2.5}
                  justify="center"
                  align="center"
                  position="relative"
                  zIndex={1}
                >
                  <Text>Sign In</Text>
                  <Flex
                    w="24px"
                    h="24px"
                    rounded="full"
                    bg="rgba(255, 255, 255, 0.22)"
                    align="center"
                    justify="center"
                    transition="transform 200ms ease"
                    _groupHover={{ transform: "translateX(3px)" }}
                  >
                    <Icon as={RiArrowRightLine} boxSize={3.5} />
                  </Flex>
                </HStack>
              )}
            </Button>
          </MotionBox>
        </VStack>
      </form>

      {/* Minimal Footer */}
      <Text
        mt={{ base: 2, sm: 3, md: 6 }}
        textAlign="center"
        fontSize="12.5px"
        color="#64748B"
        fontWeight="400"
      >
        Need help signing in?{" "}
        <Text
          as="span"
          color="#0D9488"
          fontWeight="600"
          cursor="pointer"
          _hover={{ color: "#0F766E", textDecoration: "underline" }}
        >
          Contact Clinic Support
        </Text>
      </Text>
    </MotionFlex>
  );
});

export default Login;
