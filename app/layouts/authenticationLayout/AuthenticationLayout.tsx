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
      bg={{ base: "#F4F8F8", md: "#0D2428" }}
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
        bg="#1A7470"
        opacity={0.22}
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
        bg="#2779A0"
        opacity={0.2}
        filter="blur(140px)"
        bottom="-280px"
        right="-160px"
        pointerEvents="none"
      />

      <Flex
        w="100%"
        maxW="1240px"
        h={{ base: "100%", md: "min(790px, calc(100dvh - 48px))" }}
        minH={0}
        maxH="100%"
        direction={{ base: "column", md: "row" }}
        bg="white"
        rounded={{ base: 0, md: "30px" }}
        overflow="hidden"
        position="relative"
        boxShadow={{
          base: "none",
          md: "0 32px 90px rgba(0, 0, 0, 0.28), 0 1px 0 rgba(255,255,255,0.12)",
        }}
      >
        <Box
          w={{ base: "100%", md: "54%" }}
          h={{
            base: "clamp(165px, 24dvh, 195px)",
            sm: "clamp(175px, 25dvh, 210px)",
            md: "auto",
          }}
          minH={{ md: "100%" }}
          flexShrink={0}
          position="relative"
          overflow="hidden"
          bg="#06282D"
        >
          {/* Base Modern Healthcare Gradient */}
          <Box
            position="absolute"
            inset={0}
            bgGradient="linear(145deg, #06282D 0%, #0D4E55 45%, #147B78 80%, #1FB2A6 100%)"
          />

          {/* Ambient Lighting Rings */}
          <Box
            position="absolute"
            w={{ base: "260px", md: "460px" }}
            h={{ base: "260px", md: "460px" }}
            rounded="full"
            bg="radial-gradient(circle, rgba(94, 234, 212, 0.15) 0%, transparent 70%)"
            top={{ base: "-40px", md: "60px" }}
            right={{ base: "-60px", md: "-80px" }}
            pointerEvents="none"
          />

          {/* Photography Slides with smooth blend */}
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
                opacity={0.35}
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            </Box>
          ))}

          {/* Cinematic Vignette Gradient for Crystal Clear Text Readability */}
          <Box
            position="absolute"
            inset={0}
            bgGradient="linear(to-b, rgba(6, 40, 45, 0.42) 0%, rgba(6, 40, 45, 0.12) 40%, rgba(6, 40, 45, 0.82) 100%)"
          />

          {/* Content Layer */}
          <Flex
            position="absolute"
            inset={0}
            direction="column"
            justify="space-between"
            p={{ base: 3.5, sm: 4, md: 10, lg: 12 }}
            pt={{ base: "max(10px, env(safe-area-inset-top, 10px))", sm: 3.5, md: 10 }}
            pb={{ base: 5, sm: 6, md: 10 }}
          >
            {/* Top Navigation Bar */}
            <Flex justify="space-between" align="center">
              <HStack spacing={2.5}>
                <Flex
                  w={{ base: "34px", md: "42px" }}
                  h={{ base: "34px", md: "42px" }}
                  rounded="12px"
                  align="center"
                  justify="center"
                  color="white"
                  bg="rgba(255,255,255,0.18)"
                  border="1px solid rgba(255,255,255,0.28)"
                  backdropFilter="blur(10px)"
                  boxShadow="0 2px 10px rgba(0,0,0,0.12)"
                >
                  <FaTooth size={18} />
                </Flex>
                <VStack spacing={0} align="start">
                  <HStack spacing={1.5}>
                    <Text
                      color="white"
                      fontSize={{ base: "sm", md: "md" }}
                      fontWeight="800"
                      letterSpacing="-0.3px"
                    >
                      DentalCare
                    </Text>
                    <Badge
                      bg="#99F6E4"
                      color="#0F766E"
                      rounded="full"
                      px={1.5}
                      py={0.2}
                      fontSize="9px"
                      fontWeight="900"
                      letterSpacing="0.5px"
                    >
                      PRO
                    </Badge>
                  </HStack>
                  <Text
                    color="whiteAlpha.800"
                    fontSize="9px"
                    fontWeight="700"
                    letterSpacing="1px"
                    textTransform="uppercase"
                  >
                    Clinical Suite
                  </Text>
                </VStack>
              </HStack>

              {/* Status Pill - Strictly No-Wrap */}
              <HStack
                spacing={1.5}
                rounded="full"
                px={2.5}
                py={1}
                bg="rgba(255, 255, 255, 0.16)"
                border="1px solid rgba(255, 255, 255, 0.24)"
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
                  fontSize="9.5px"
                  fontWeight="700"
                  letterSpacing="0.4px"
                >
                  CLINIC PORTAL
                </Text>
              </HStack>
            </Flex>

            {/* Headline and Carousel Section */}
            <Box maxW={{ md: "520px" }}>
              <HStack
                display={{ base: "none", md: "inline-flex" }}
                spacing={1.5}
                mb={{ base: 2, md: 4 }}
                px={2.5}
                py={1.5}
                rounded="full"
                bg="rgba(255,255,255,0.13)"
                border="1px solid rgba(255,255,255,0.2)"
              >
                <Icon as={RiSparklingFill} color="#A7F3D0" boxSize={3.5} />
                <Text
                  color="white"
                  fontSize="9px"
                  fontWeight="800"
                  letterSpacing="1.1px"
                >
                  {slide.tag}
                </Text>
              </HStack>

              <Text
                color="white"
                fontSize={{ base: "18px", sm: "21px", md: "40px", lg: "46px" }}
                fontWeight="800"
                letterSpacing={{ base: "-0.5px", md: "-1.5px" }}
                lineHeight={{ base: 1.15, md: 1.05 }}
              >
                {slide.headline}{" "}
                <Text as="span" color="#5EEAD4" textShadow="0 2px 10px rgba(94, 234, 212, 0.3)">
                  {slide.accent}
                </Text>
              </Text>

              <Text
                display={{ base: "none", md: "block" }}
                color="whiteAlpha.800"
                fontSize="sm"
                lineHeight="1.8"
                mt={4}
                maxW="440px"
              >
                {slide.description}
              </Text>

              {/* Carousel Indicators with Bottom Clearance */}
              <HStack spacing={1.5} mt={{ base: 1.5, md: 6 }} pb={{ base: 1.5, md: 0 }}>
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
                    boxShadow={currentSlide === index ? "0 0 8px rgba(94, 234, 212, 0.6)" : "none"}
                    _hover={{ bg: "#5EEAD4" }}
                    _active={{ transform: "none" }}
                    transition="all 250ms ease"
                  />
                ))}
              </HStack>

              <HStack
                display={{ base: "none", md: "flex" }}
                spacing={5}
                mt={8}
                pt={5}
                borderTop="1px solid rgba(255,255,255,0.2)"
              >
                {TRUST_POINTS.map(({ icon, label }) => (
                  <HStack key={label} spacing={2}>
                    <Icon as={icon} color="#A7F3D0" boxSize={4} />
                    <Text color="whiteAlpha.900" fontSize="xs" fontWeight="600">
                      {label}
                    </Text>
                  </HStack>
                ))}
              </HStack>
            </Box>
          </Flex>
        </Box>

        <Flex
          flex="1"
          direction="column"
          justify={{ base: "space-between", md: "center" }}
          align="center"
          minH={0}
          overflow={{ base: "hidden", md: "auto" }}
          px={{ base: 4, sm: 7, md: 9, lg: 12 }}
          pt={{ base: 3.5, sm: 4.5, md: 10 }}
          pb={{ base: "calc(10px + env(safe-area-inset-bottom, 0px))", md: 10 }}
          bg={{ base: "#FAFCFC", md: "white" }}
          roundedTop={{ base: "24px", md: 0 }}
          mt={{ base: "-16px", md: 0 }}
          position="relative"
          zIndex={2}
          boxShadow={{ base: "0 -8px 24px rgba(0, 0, 0, 0.08)", md: "none" }}
        >
          <Box w="100%" maxW="410px" h={{ base: "100%", md: "auto" }}>
            {children}
          </Box>
        </Flex>
      </Flex>
    </Flex>
  );
};

export default AuthenticationLayout;
