"use client";

import {
  Badge,
  Box,
  Button,
  Flex,
  HStack,
  Icon,
  Image,
  Text,
  VStack,
} from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FaTooth } from "react-icons/fa";
import {
  RiHeartPulseLine,
  RiShieldCheckLine,
  RiSparklingFill,
  RiTimeLine,
} from "react-icons/ri";

const SHOWCASE_SLIDES = [
  {
    image:
      "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1400&q=85",
    tag: "CARE THAT FEELS DIFFERENT",
    headline: "A brighter practice",
    accent: "starts here.",
    description:
      "The thoughtful tools behind calmer visits, healthier smiles, and a practice that runs beautifully.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=1400&q=85",
    tag: "YOUR PRACTICE, IN SYNC",
    headline: "Every detail,",
    accent: "beautifully connected.",
    description:
      "Bring your team, patients, and day-to-day operations together in one clear, dependable workspace.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1400&q=85",
    tag: "MADE FOR MODERN DENTISTRY",
    headline: "More time for",
    accent: "what matters.",
    description:
      "Spend less time coordinating care and more time making every patient feel at home.",
  },
];

const TRUST_POINTS = [
  { icon: RiShieldCheckLine, label: "Privacy first" },
  { icon: RiTimeLine, label: "Always in sync" },
  { icon: RiHeartPulseLine, label: "Care focused" },
];

const MotionBox = motion(Box);
const MotionFlex = motion(Flex);

const AuthenticationLayout = ({ children }: { children: React.ReactNode }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const slide = SHOWCASE_SLIDES[currentSlide];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentSlide((previous) => (previous + 1) % SHOWCASE_SLIDES.length);
    }, 7000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <Flex
      h="100dvh"
      minH={0}
      maxH="100dvh"
      w="100%"
      align="center"
      justify="center"
      bg={{ base: "#FFFFFF", md: "#0B1F2A" }}
      p={{ base: 0, md: 6, lg: 10 }}
      overflow="hidden"
      position="relative"
    >
      <Box
        display={{ base: "none", md: "block" }}
        position="absolute"
        w="500px"
        h="500px"
        rounded="full"
        bg="#0D9488"
        opacity={0.18}
        filter="blur(130px)"
        top="-230px"
        left="-140px"
        pointerEvents="none"
      />
      <Box
        display={{ base: "none", md: "block" }}
        position="absolute"
        w="520px"
        h="520px"
        rounded="full"
        bg="#164E63"
        opacity={0.22}
        filter="blur(140px)"
        bottom="-280px"
        right="-160px"
        pointerEvents="none"
      />

      <Flex
        w="100%"
        maxW="1200px"
        h={{ base: "100%", md: "min(760px, calc(100dvh - 48px))" }}
        minH={0}
        maxH="100%"
        direction={{ base: "column", md: "row" }}
        bg={{ base: "#FFFFFF", md: "white" }}
        rounded={{ base: 0, md: "28px" }}
        overflow="hidden"
        position="relative"
        boxShadow={{
          base: "none",
          md: "0 32px 80px rgba(0, 0, 0, 0.32), 0 1px 0 rgba(255,255,255,0.1)",
        }}
      >
        {/* Mobile Tooth-Shaped Header with Custom Cut-Out Effect */}
        <Box
          display={{ base: "block", md: "none" }}
          w="100%"
          h="clamp(168px, 23.5dvh, 215px)"
          flexShrink={0}
          position="relative"
          overflow="hidden"
          bgGradient="linear(145deg, #071923 0%, #0D3B49 48%, #0E6D6E 82%, #14B8A6 100%)"
        >
          {/* Ambient Enamel Glow Orbs */}
          <MotionBox
            position="absolute"
            w="220px"
            h="220px"
            rounded="full"
            bg="radial-gradient(circle, rgba(94, 234, 212, 0.22) 0%, transparent 70%)"
            top="-70px"
            right="-50px"
            pointerEvents="none"
            animate={{ scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
          <MotionBox
            position="absolute"
            w="180px"
            h="180px"
            rounded="full"
            bg="radial-gradient(circle, rgba(20, 184, 166, 0.2) 0%, transparent 70%)"
            bottom="10px"
            left="-40px"
            pointerEvents="none"
            animate={{ scale: [1, 1.1, 1], opacity: [0.6, 0.9, 0.6] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Subtle Decorative Tooth Crown Silhouette in Header */}
          <Box
            position="absolute"
            top="14px"
            right="-18px"
            opacity={0.07}
            transform="rotate(14deg)"
            pointerEvents="none"
          >
            <FaTooth size={120} color="#99F6E4" />
          </Box>

          {/* Header Content */}
          <Flex
            position="relative"
            zIndex={2}
            h="100%"
            direction="column"
            align="center"
            justify="center"
            pt="max(10px, env(safe-area-inset-top, 10px))"
            pb="34px"
            px={5}
          >
            <MotionFlex
              initial={{ opacity: 0, y: -10, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              direction="column"
              align="center"
            >
              {/* Floating Tooth Emblem */}
              <MotionBox
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                mb={2}
              >
                <Flex
                  w="46px"
                  h="46px"
                  rounded="16px"
                  align="center"
                  justify="center"
                  color="white"
                  bg="rgba(255, 255, 255, 0.14)"
                  border="1.5px solid rgba(153, 246, 228, 0.38)"
                  backdropFilter="blur(12px)"
                  boxShadow="0 10px 28px rgba(0, 0, 0, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.28)"
                >
                  <FaTooth size={20} color="#99F6E4" />
                </Flex>
              </MotionBox>

              <HStack spacing={2} align="center">
                <Text
                  color="white"
                  fontSize="19px"
                  fontWeight="800"
                  letterSpacing="-0.4px"
                  lineHeight="1.1"
                >
                  DentalCare
                </Text>
                <Badge
                  bg="rgba(94, 234, 212, 0.2)"
                  color="#99F6E4"
                  border="1px solid rgba(94, 234, 212, 0.4)"
                  rounded="full"
                  px={2}
                  py={0.5}
                  fontSize="9px"
                  fontWeight="800"
                  letterSpacing="0.6px"
                >
                  PRO
                </Badge>
              </HStack>

              <Text
                color="whiteAlpha.800"
                fontSize="10px"
                fontWeight="600"
                letterSpacing="1.4px"
                textTransform="uppercase"
                mt={0.5}
              >
                Clinical Suite
              </Text>
            </MotionFlex>
          </Flex>

          {/* Custom Tooth-Inspired Layered Cut-Out SVG */}
          <Box
            position="absolute"
            bottom="-1px"
            left={0}
            right={0}
            w="100%"
            h="48px"
            zIndex={3}
            pointerEvents="none"
          >
            <svg
              viewBox="0 0 400 72"
              preserveAspectRatio="none"
              style={{ width: "100%", height: "100%", display: "block" }}
            >
              {/* Soft Translucent Enamel Layer */}
              <path
                d="M0,72 L0,30 C42,60 92,62 132,36 C158,19 178,8 200,8 C222,8 242,19 268,36 C308,62 358,60 400,30 L400,72 Z"
                fill="rgba(94, 234, 212, 0.24)"
              />
              {/* Main Foreground Cut-Out Matching Open Form Canvas */}
              <path
                d="M0,72 L0,36 C38,66 88,68 128,42 C156,24 178,14 200,14 C222,14 244,24 272,42 C312,68 362,66 400,36 L400,72 Z"
                fill="#FFFFFF"
              />
            </svg>
          </Box>
        </Box>

        {/* Desktop Left Showcase Panel */}
        <Box
          display={{ base: "none", md: "block" }}
          w={{ md: "50%" }}
          minH={{ md: "100%" }}
          flexShrink={0}
          position="relative"
          overflow="hidden"
          bg="#0B1F2A"
        >
          {/* Refined Navy-to-Teal Healthcare Gradient */}
          <Box
            position="absolute"
            inset={0}
            bgGradient="linear(150deg, #0B1F2A 0%, #0F3847 48%, #0E6467 84%, #0D9488 100%)"
          />

          {/* Subtle Ambient Accent */}
          <Box
            position="absolute"
            w="440px"
            h="440px"
            rounded="full"
            bg="radial-gradient(circle, rgba(45, 212, 191, 0.14) 0%, transparent 70%)"
            top="40px"
            right="-90px"
            pointerEvents="none"
          />

          {/* Photography Slides with subtle blend */}
          {SHOWCASE_SLIDES.map((item, index) => (
            <Box
              key={item.tag}
              position="absolute"
              inset={0}
              opacity={currentSlide === index ? 1 : 0}
              transition="opacity 700ms ease"
              pointerEvents="none"
            >
              <Image
                src={item.image}
                alt=""
                aria-hidden="true"
                w="100%"
                h="100%"
                objectFit="cover"
                objectPosition="center"
                opacity={0.22}
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            </Box>
          ))}

          {/* Clean Vignette Gradient */}
          <Box
            position="absolute"
            inset={0}
            bgGradient="linear(to-b, rgba(11, 31, 42, 0.35) 0%, rgba(11, 31, 42, 0.18) 45%, rgba(11, 31, 42, 0.78) 100%)"
          />

          {/* Content Layer */}
          <Flex
            position="absolute"
            inset={0}
            direction="column"
            justify="space-between"
            px={{ md: 10, lg: 12 }}
            py={10}
          >
            {/* Top Branding Bar */}
            <Flex justify="space-between" align="center">
              <HStack spacing={3}>
                <Flex
                  w="42px"
                  h="42px"
                  rounded="12px"
                  align="center"
                  justify="center"
                  color="white"
                  bg="rgba(255, 255, 255, 0.14)"
                  border="1px solid rgba(255, 255, 255, 0.22)"
                  backdropFilter="blur(10px)"
                >
                  <FaTooth size={17} />
                </Flex>
                <VStack spacing={0} align="start">
                  <HStack spacing={1.5}>
                    <Text
                      color="white"
                      fontSize="17px"
                      fontWeight="700"
                      letterSpacing="-0.3px"
                    >
                      DentalCare
                    </Text>
                    <Badge
                      bg="rgba(94, 234, 212, 0.2)"
                      color="#99F6E4"
                      border="1px solid rgba(94, 234, 212, 0.35)"
                      rounded="full"
                      px={2}
                      py={0.5}
                      fontSize="9px"
                      fontWeight="800"
                      letterSpacing="0.6px"
                    >
                      PRO
                    </Badge>
                  </HStack>
                  <Text
                    color="whiteAlpha.700"
                    fontSize="10px"
                    fontWeight="600"
                    letterSpacing="0.8px"
                    textTransform="uppercase"
                  >
                    Clinical Suite
                  </Text>
                </VStack>
              </HStack>

              <HStack
                spacing={1.5}
                rounded="full"
                px={3}
                py={1}
                bg="rgba(255, 255, 255, 0.12)"
                border="1px solid rgba(255, 255, 255, 0.2)"
                backdropFilter="blur(10px)"
                whiteSpace="nowrap"
                flexShrink={0}
              >
                <Box
                  w="6px"
                  h="6px"
                  rounded="full"
                  bg="#34D399"
                  boxShadow="0 0 8px #34D399"
                />
                <Text
                  color="white"
                  fontSize="10px"
                  fontWeight="700"
                  letterSpacing="0.5px"
                >
                  CLINIC PORTAL
                </Text>
              </HStack>
            </Flex>

            {/* Headline Section */}
            <Box maxW="480px">
              <HStack
                display="inline-flex"
                spacing={1.5}
                mb={4}
                px={3}
                py={1.5}
                rounded="full"
                bg="rgba(255,255,255,0.12)"
                border="1px solid rgba(255,255,255,0.18)"
              >
                <Icon as={RiSparklingFill} color="#99F6E4" boxSize={3.5} />
                <Text
                  color="white"
                  fontSize="9.5px"
                  fontWeight="700"
                  letterSpacing="1px"
                >
                  {slide.tag}
                </Text>
              </HStack>

              <Text
                color="white"
                fontSize={{ md: "38px", lg: "42px" }}
                fontWeight="700"
                letterSpacing="-1.2px"
                lineHeight={1.08}
              >
                {slide.headline}{" "}
                <Text as="span" color="#5EEAD4">
                  {slide.accent}
                </Text>
              </Text>

              <Text
                color="whiteAlpha.800"
                fontSize="sm"
                lineHeight="1.75"
                mt={4}
                maxW="420px"
              >
                {slide.description}
              </Text>

              <HStack spacing={1.5} mt={6}>
                {SHOWCASE_SLIDES.map((item, index) => (
                  <Button
                    key={item.tag}
                    type="button"
                    aria-label={`Show slide ${index + 1}`}
                    onClick={() => setCurrentSlide(index)}
                    minW={currentSlide === index ? "22px" : "6px"}
                    w={currentSlide === index ? "22px" : "6px"}
                    h="6px"
                    p={0}
                    rounded="full"
                    bg={currentSlide === index ? "#5EEAD4" : "whiteAlpha.500"}
                    _hover={{ bg: "#5EEAD4" }}
                    _active={{ transform: "none" }}
                    transition="all 250ms ease"
                  />
                ))}
              </HStack>

              <HStack
                spacing={5}
                mt={8}
                pt={5}
                borderTop="1px solid rgba(255,255,255,0.16)"
              >
                {TRUST_POINTS.map(({ icon, label }) => (
                  <HStack key={label} spacing={2}>
                    <Icon as={icon} color="#99F6E4" boxSize={4} />
                    <Text color="whiteAlpha.900" fontSize="xs" fontWeight="600">
                      {label}
                    </Text>
                  </HStack>
                ))}
              </HStack>
            </Box>
          </Flex>
        </Box>

        {/* Form Area: Open, Full-Bleed Canvas on Mobile, Clean Panel on Desktop */}
        <Flex
          flex="1"
          direction="column"
          justify={{ base: "flex-start", md: "center" }}
          align="center"
          minH={0}
          overflow="hidden"
          px={{ base: 6, sm: 8, md: 10, lg: 12 }}
          pt={{ base: 2, sm: 3, md: 10 }}
          pb={{ base: "max(18px, env(safe-area-inset-bottom, 18px))", md: 10 }}
          bg="white"
          position="relative"
          zIndex={2}
        >
          <Box
            w="100%"
            maxW={{ base: "420px", md: "400px" }}
            h={{ base: "100%", md: "auto" }}
          >
            {children}
          </Box>
        </Flex>
      </Flex>
    </Flex>
  );
};

export default AuthenticationLayout;
