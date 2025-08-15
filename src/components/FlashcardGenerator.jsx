import { useState } from "react";
import {
  Box, Button, NumberInput, NumberInputField, NumberInputStepper,
  NumberIncrementStepper, NumberDecrementStepper, Text, SimpleGrid, useToast
} from "@chakra-ui/react";
import { readFileContent, countWords, calculateMaxFlashcards, generateFlashcards } from "../utils/textProcessing";
import FileUploader from "./FileUploader";
import Flashcard from "./Flashcard";

export default function FlashcardGenerator() {
  const [maxFlashcards, setMaxFlashcards] = useState(0);
  const [selectedCount, setSelectedCount] = useState(1);
  const [flashcards, setFlashcards] = useState([]);
  const [fileText, setFileText] = useState("");
  const toast = useToast();

  const handleFileLoaded = async (file) => {
    try {
      const text = await readFileContent(file);
      setFileText(text);
      const words = countWords(text);
      const max = calculateMaxFlashcards(words);
      setMaxFlashcards(max);
      setSelectedCount(Math.min(5, max));
      setFlashcards([]);
    } catch (err) {
      toast({ title: "Error reading file", status: "error" });
    }
  };

  const handleGenerate = () => {
    if (!fileText) {
      toast({ title: "Please upload a file first", status: "warning" });
      return;
    }
    const generated = generateFlashcards(fileText, selectedCount);
    setFlashcards(generated);
  };

  return (
    <Box>
      <FileUploader onFileLoaded={handleFileLoaded} />
      {maxFlashcards > 0 && (
        <Box mt={6}>
          <Text>Max flashcards from file: <b>{maxFlashcards}</b></Text>
          <NumberInput
            min={1}
            max={maxFlashcards}
            value={selectedCount}
            onChange={(_, value) => setSelectedCount(value)}
            mt={2}
            size="sm"
            maxW="100px"
          >
            <NumberInputField />
            <NumberInputStepper>
              <NumberIncrementStepper />
              <NumberDecrementStepper />
            </NumberInputStepper>
          </NumberInput>
          <Button mt={3} colorScheme="teal" onClick={handleGenerate}>
            Generate Flashcards
          </Button>
        </Box>
      )}
      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} mt={6}>
        {flashcards.map((fc, idx) => (
          <Flashcard key={idx} {...fc} />
        ))}
      </SimpleGrid>
    </Box>
  );
}
