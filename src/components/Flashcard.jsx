import { Box, Text, VStack, Button } from "@chakra-ui/react";

export default function Flashcard({ question, options, answer }) {
  return (
    <Box
      borderWidth={1}
      borderRadius="lg"
      p={4}
      bg="white"
      shadow="md"
      _hover={{ shadow: "lg", transform: "scale(1.02)" }}
      transition="0.2s"
    >
      <Text fontWeight="bold" mb={3}>{question}</Text>
      <VStack spacing={2}>
        {options.map((opt, idx) => (
          <Button
            key={idx}
            variant="outline"
            colorScheme={opt.startsWith(answer) ? "green" : "gray"}
            width="100%"
          >
            {opt}
          </Button>
        ))}
      </VStack>
    </Box>
  );
}
