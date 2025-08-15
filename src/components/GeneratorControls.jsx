// GeneratorControls.jsx
import {
  Box, Button, NumberInput, NumberInputField, NumberInputStepper,
  NumberIncrementStepper, NumberDecrementStepper, Text, Flex, Spinner
} from "@chakra-ui/react";

export default function GeneratorControls({
  maxFlashcards, defaultCount, onChangeCount, onGenerate, loading, wordCount
}) {
  return (
    <Box mt={4} bg="white" p={4} borderRadius="lg" shadow="sm">
      <Text fontSize="sm" color="gray.600">Words: {wordCount} • Max cards: {maxFlashcards}</Text>
      <Flex align="center" mt={3} gap={3} flexWrap="wrap">
        <NumberInput
          min={1}
          max={maxFlashcards}
          value={defaultCount}
          onChange={(_, val)=> onChangeCount(val)}
          size="sm"
          maxW="120px"
        >
          <NumberInputField />
          <NumberInputStepper>
            <NumberIncrementStepper />
            <NumberDecrementStepper />
          </NumberInputStepper>
        </NumberInput>

        <Button colorScheme="teal" onClick={onGenerate} isDisabled={loading}>
          {loading ? (<><Spinner size="sm" mr={2}/> Generating</>) : "Generate"}
        </Button>

      </Flex>
      <Text mt={2} fontSize="xs" color="gray.500">
        If your file is short, the app will cap the number of quality flashcards — you can still try to generate more, but repeated/variation cards may appear.
      </Text>
    </Box>
  );
}
