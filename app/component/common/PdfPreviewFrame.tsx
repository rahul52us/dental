"use client";

import React from "react";
import { Box, Button, Text, VStack } from "@chakra-ui/react";
import { FiDownload, FiExternalLink } from "react-icons/fi";

interface PdfPreviewFrameProps {
  url: string;
  title?: string;
  fileName?: string;
}

const PdfPreviewFrame: React.FC<PdfPreviewFrameProps> = ({
  url,
  title = "PDF Preview",
  fileName = "document.pdf",
}) => {
  const isMobile =
    typeof navigator !== "undefined" &&
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      document.body.removeChild(link);
    }, 100);
  };

  if (isMobile) {
    return (
      <VStack
        w="100%"
        bg="white"
        borderRadius="xl"
        p={6}
        spacing={4}
        shadow="lg"
        border="1px solid"
        borderColor="gray.200"
        mt={4}
      >
        <Text fontWeight="bold" fontSize="md" color="gray.700" textAlign="center">
          PDF Ready for Mobile View
        </Text>
        <Text fontSize="sm" color="gray.500" textAlign="center">
          Mobile browsers do not support inline PDF preview. Tap below to open or download.
        </Text>
        <Button
          w="full"
          colorScheme="blue"
          leftIcon={<FiExternalLink />}
          onClick={() => window.open(url, "_blank", "noopener,noreferrer")}
          borderRadius="xl"
        >
          Open PDF
        </Button>
        <Button
          w="full"
          variant="outline"
          colorScheme="blue"
          leftIcon={<FiDownload />}
          onClick={handleDownload}
          borderRadius="xl"
        >
          Download PDF
        </Button>
      </VStack>
    );
  }

  return (
    <Box w="100%" h="100%" flex="1">
      <iframe
        title={title}
        src={`${url}#toolbar=1&navpanes=0&view=FitH`}
        width="100%"
        height="100%"
        style={{ border: "none" }}
      />
    </Box>
  );
};

export default PdfPreviewFrame;
