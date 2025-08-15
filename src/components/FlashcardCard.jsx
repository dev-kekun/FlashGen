// FlashcardCard.jsx
import { Box, Text, VStack, Button, HStack } from "@chakra-ui/react";
import { motion } from "framer-motion";

const MotionBox = motion(Box);

export default function FlashcardCard({
  qIndex, total, question, choices, onAnswer, revealed, disabled, selectedIndex
}) {
  return (
    <MotionBox
      p={4}
      bg="white"
      borderWidth={1}
      borderRadius="lg"
      shadow="sm"
      whileHover={{ scale: 1.02 }}
    >
      <HStack justify="space-between" mb={3}>
        <Text fontSize="sm" color="gray.500">Q {qIndex+1} / {total}</Text>
      </HStack>

      <VStack align="stretch">
        <Text fontWeight="semibold" mb={2}>{question}</Text>
        {choices.map((c, i) => {
          const isSelected = selectedIndex === i;
          return (
            <Button
              key={i}
              onClick={()=> onAnswer(i)}
              variant={revealed ? (i === selectedIndex ? (i === revealed ? "solid" : "outline") : "outline") : "outline"}
              colorScheme={revealed ? (i === revealed ? "green" : (isSelected ? "red" : "gray")) : "teal"}
              isDisabled={disabled}
              justifyContent="flex-start"
            >
              <Box fontWeight="semibold" mr={3}>{String.fromCharCode(65 + i)}.</Box> {c}
            </Button>
          );
        })}
      </VStack>
    </MotionBox>
  );
}
