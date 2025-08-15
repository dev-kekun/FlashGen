// Game.jsx - with review mode
import { useState } from "react";
import { Box, SimpleGrid, Text, Button, VStack, HStack, useToast } from "@chakra-ui/react";
import FlashcardCard from "./FlashcardCard";
import { generateMCQsFromText } from "../utils/textProcessing";

export default function Game({ text, count, onBack }) {
  const [mcqs, setMcqs] = useState(() => generateMCQsFromText(text, count));
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [revealedIndex, setRevealedIndex] = useState(null);
  const [isFinished, setIsFinished] = useState(false);
  const [reviewMode, setReviewMode] = useState(false);
  const [userAnswers, setUserAnswers] = useState([]);
  const toast = useToast();

  const handleAnswer = (choiceIndex) => {
    const q = mcqs[idx];
    const correct = q.correctIndex;

    if (choiceIndex === correct) {
      setScore(s => s + 1);
      toast({ title: "Correct!", status: "success", duration: 900, isClosable: true });
    } else {
      toast({ title: "Incorrect", status: "error", duration: 900, isClosable: true });
    }

    setSelectedIndex(choiceIndex);
    setRevealedIndex(correct);

    // save user's answer
    setUserAnswers(prev => [...prev, choiceIndex]);

    setTimeout(() => {
      const next = idx + 1;
      if (next >= mcqs.length) {
        setIsFinished(true);
      } else {
        setIdx(next);
        setSelectedIndex(null);
        setRevealedIndex(null);
      }
    }, 700);
  };

  if (!mcqs.length) return <Text>No questions generated.</Text>;

  // Finished game: show score and review button
  if (isFinished && !reviewMode) {
    return (
      <VStack spacing={4}>
        <Text fontSize="2xl" fontWeight="bold">Finished!</Text>
        <Text fontSize="lg">You got {score} out of {mcqs.length} correct!</Text>
        <HStack>
          <Button onClick={() => setReviewMode(true)}>Review Answers</Button>
          <Button variant="ghost" onClick={onBack}>Back</Button>
        </HStack>
      </VStack>
    );
  }

  // Review mode
  if (reviewMode) {
    return (
      <VStack spacing={4}>
        <Text fontSize="2xl" fontWeight="bold">Review Answers</Text>
        {mcqs.map((q, i) => {
          const userChoice = userAnswers[i];
          const correctChoice = q.correctIndex;
          return (
            <Box key={i} p={3} borderWidth={1} borderRadius="md" w="100%">
              <Text fontWeight="bold">{i + 1}. {q.question}</Text>
              <VStack mt={2} align="start">
                {q.choices.map((c, idx) => {
                  let color = "gray.600";
                  if (idx === correctChoice) color = "green.500";
                  if (idx === userChoice && idx !== correctChoice) color = "red.500";
                  return <Text key={idx} color={color}>{String.fromCharCode(65+idx)}. {c}</Text>;
                })}
              </VStack>
            </Box>
          );
        })}
        <HStack mt={4}>
          <Button onClick={() => {
            setIdx(0); setIsFinished(false); setScore(0); setSelectedIndex(null); setRevealedIndex(null);
            setUserAnswers([]); setReviewMode(false);
            setMcqs(generateMCQsFromText(text, count));
          }}>Retry</Button>
          <Button variant="ghost" onClick={onBack}>Back</Button>
        </HStack>
      </VStack>
    );
  }

  // Game in progress
  const q = mcqs[idx];
  return (
    <Box>
      <Text mb={3}>Question {idx + 1} of {mcqs.length}</Text>
      <SimpleGrid columns={{ base: 1 }} spacing={4}>
        <FlashcardCard
          qIndex={idx}
          total={mcqs.length}
          question={q.question}
          choices={q.choices}
          onAnswer={handleAnswer}
          revealed={revealedIndex}
          disabled={selectedIndex !== null}
          selectedIndex={selectedIndex}
        />
      </SimpleGrid>
      <Text mt={4}>Score: {score}</Text>
    </Box>
  );
}
