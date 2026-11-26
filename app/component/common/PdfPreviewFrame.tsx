"use client";

import React, { useEffect, useState } from "react";
import {
  Badge,
  Box,
  Center,
  Image,
  Skeleton,
  Text,
  VStack,
  useColorModeValue,
} from "@chakra-ui/react";
import { FiFileText } from "react-icons/fi";
import {
  isNativePlatform,
  renderPdfPagesNative,
  urlToBase64,
} from "../../config/utils/fileDownload";

interface PdfPreviewFrameProps {
  url?: string | null;
  base64?: string | null;
  title?: string;
}

const PdfPreviewFrame: React.FC<PdfPreviewFrameProps> = ({
  url,
  base64,
  title = "PDF Preview",
}) => {
  const [pages, setPages] = useState<string[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [rendering, setRendering] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const native = isNativePlatform();

  const pageBg = useColorModeValue("white", "gray.800");
  const containerBg = useColorModeValue("gray.100", "gray.900");
  const borderColor = useColorModeValue("gray.200", "gray.700");

  useEffect(() => {
    if (!native) return;
    let cancelled = false;

    const loadPages = async () => {
      try {
        setRendering(true);
        setRenderError(null);
        let b64 = base64 || "";
        if (!b64 && url) {
          b64 = await urlToBase64(url);
        }
        if (!b64) return;
        const res = await renderPdfPagesNative(b64, 25);
        if (!cancelled) {
          setPages(res.pages || []);
          setTotalPages(res.totalPages || res.pages?.length || 0);
        }
      } catch (err: any) {
        if (!cancelled) {
          setRenderError(err?.message || "Unable to preview PDF in-app");
        }
      } finally {
        if (!cancelled) {
          setRendering(false);
        }
      }
    };

    loadPages();
    return () => {
      cancelled = true;
    };
  }, [native, url, base64]);

  if (!native) {
    if (!url) return null;
    return (
      <iframe
        title={title}
        src={`${url}#toolbar=1&navpanes=0&view=FitH`}
        width="100%"
        height="100%"
        style={{ border: "none" }}
      />
    );
  }

  if (rendering) {
    return (
      <VStack spacing={4} p={4} w="100%" bg={containerBg} h="100%" overflowY="auto">
        <Skeleton h="48px" w="100%" borderRadius="xl" />
        <Skeleton h="420px" w="100%" borderRadius="xl" />
      </VStack>
    );
  }

  if (renderError || pages.length === 0) {
    return (
      <Center h="100%" p={6} flexDirection="column" textAlign="center" bg={containerBg}>
        <Box p={4} borderRadius="full" bg="blue.50" color="blue.500" mb={3}>
          <FiFileText size={32} />
        </Box>
        <Text fontWeight="bold" fontSize="sm" color="gray.700">
          {renderError ? "In-app preview unavailable" : "PDF Ready"}
        </Text>
        <Text fontSize="xs" color="gray.500" mt={1}>
          Tap &quot;Download PDF&quot; or &quot;Open Fullscreen&quot; above to view in your device&apos;s PDF viewer.
        </Text>
      </Center>
    );
  }

  return (
    <Box w="100%" h="100%" overflowY="auto" bg={containerBg} p={{ base: 2, md: 4 }}>
      <VStack spacing={3} w="100%">
        {pages.map((src, idx) => (
          <Box
            key={idx}
            w="100%"
            bg={pageBg}
            borderRadius="lg"
            overflow="hidden"
            border="1px solid"
            borderColor={borderColor}
            boxShadow="sm"
            position="relative"
          >
            <Badge
              position="absolute"
              top={2}
              right={2}
              colorScheme="blackAlpha"
              bg="blackAlpha.700"
              color="white"
              fontSize="10px"
              borderRadius="full"
              px={2}
              py={0.5}
            >
              Page {idx + 1} / {totalPages}
            </Badge>
            <Image src={src} alt={`${title} page ${idx + 1}`} w="100%" h="auto" display="block" />
          </Box>
        ))}
      </VStack>
    </Box>
  );
};

export default PdfPreviewFrame;
