// App.jsx - glue everything together
import { useState } from "react";
import { Container, Heading, Box, SimpleGrid } from "@chakra-ui/react";
import FileUploader from "./components/FileUploader";
import GeneratorControls from "./components/GeneratorControls";
import Game from "./components/Game";
import { readFileContent } from "./utils/fileParser";
import { countWords, calculateMaxFlashcards } from "./utils/textProcessing";

export default function App() {
  const [fileText, setFileText] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [maxCards, setMaxCards] = useState(1);
  const [selectedCount, setSelectedCount] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [mode, setMode] = useState("setup"); // 'setup' or 'game'

  async function handleFileLoaded(file) {
    setIsGenerating(true);
    try {
      const txt = await readFileContent(file);
      setFileText(txt);
      const wc = countWords(txt);
      const max = calculateMaxFlashcards(wc);
      setWordCount(wc);
      setMaxCards(max);
      setSelectedCount(Math.min(5, max));
    } catch (err) {
      console.error(err);
      alert("Failed to read file. Make sure it is .txt, .pdf or .docx");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <Box bg="gray.50" minH="100vh" py={10}>
      <Container maxW="container.lg">
        <Heading mb={6} textAlign="center" color="teal.600">FlashGen — Upload → Generate → Play</Heading>

        {mode === "setup" && (
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
            <FileUploader onFileLoaded={handleFileLoaded} isLoading={isGenerating} />
            <Box>
              <GeneratorControls
                maxFlashcards={maxCards}
                defaultCount={selectedCount}
                onChangeCount={(v)=> setSelectedCount(Number(v))}
                onGenerate={()=> setMode("game")}
                loading={isGenerating}
                wordCount={wordCount}
              />
              <Box mt={4}>
                <p><b>Preview:</b></p>
                <p style={{whiteSpace:"pre-wrap", maxHeight:160, overflow:"auto", background:"#fff", padding:8, borderRadius:8}}>
                  {fileText.slice(0, 1000) || "Upload a file to preview text..."}
                </p>
              </Box>
            </Box>
          </SimpleGrid>
        )}

        {mode === "game" && (
          <Game text={fileText} count={selectedCount} onBack={()=> setMode("setup")} />
        )}
      </Container>
    </Box>
  );
}
