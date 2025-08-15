// FileUploader.jsx
import { Box, Text, VStack, Icon, VisuallyHidden } from "@chakra-ui/react";
import { FiUploadCloud } from "react-icons/fi";

export default function FileUploader({ onFileLoaded, isLoading }) {
  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (file) onFileLoaded(file);
  };

  return (
    <Box
      pos="relative"
      p={6}
      borderWidth={2}
      borderRadius="xl"
      borderStyle="dashed"
      bg="white"
      _hover={{ borderColor: "teal.400", bg: "gray.50" }}
      transition="all .18s"
    >
      <VStack spacing={3}>
        <Icon as={FiUploadCloud} boxSize={12} color="teal.500" />
        <Text fontWeight="bold">Drop or click to upload</Text>
        <Text fontSize="sm" color="gray.500">Supports .txt, .pdf, .docx</Text>
      </VStack>

      <VisuallyHidden>
        <input type="file" accept=".txt,.pdf,.docx" onChange={handleFile} />
      </VisuallyHidden>

      {/* translucent overlay file input to cover the box (better UX) */}
      <input
        type="file"
        accept=".txt,.pdf,.docx"
        style={{
          opacity: 0,
          position: "absolute",
          inset: 0,
          cursor: "pointer",
        }}
        onChange={handleFile}
        disabled={isLoading}
      />
    </Box>
  );
}
