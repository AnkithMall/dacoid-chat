import React, { useState } from "react";
import axios from "@/api/axios";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Sparkles, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const GenerateContent = ({ setBotDescription }) => {
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [generatePrompt, setGeneratePrompt] = useState("");
  const [generateLoad, setGenerateLoad] = useState(false);
  const session = useAuth();

  const handleGenerateInstructions = () => {
    setIsGenerateModalOpen(true);
  };

  const handleGenerateSubmit = async () => {
    setGenerateLoad(true);
    try {
      const response = await axios.post(
        "/bot/generateInstructions",
        { prompt: generatePrompt },
        {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        }
      );
      setBotDescription(response.data.instructions);
      setIsGenerateModalOpen(false);
    } catch (error) {
      console.error("Error generating instructions:", error);
    } finally {
      setGenerateLoad(false);
    }
  };
  return (
    <div>
      <TooltipProvider disableHoverableContent>
        <Tooltip>
          <TooltipTrigger onClick={handleGenerateInstructions}>
            <div className="flex items-center gap-1">
              <span>Generate Content</span>
              <Sparkles className="w-4 h-4" />
            </div>
          </TooltipTrigger>
          <TooltipContent className="w-[200px]">
            <b>Generate Content:</b> Click to generate content for the chatbot.
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <Dialog open={isGenerateModalOpen} onOpenChange={setIsGenerateModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Generate Instructions</DialogTitle>
            <DialogClose className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </DialogClose>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <Label htmlFor="generatePrompt" className="text-[#667085]">
              Enter a prompt to generate instructions:
            </Label>
            <Textarea
              id="generatePrompt"
              placeholder="Enter your prompt here..."
              value={generatePrompt}
              onChange={(e) => setGeneratePrompt(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setIsGenerateModalOpen(false)}
                disabled={generateLoad}
              >
                Cancel
              </Button>
              <Button onClick={handleGenerateSubmit} disabled={generateLoad}>
                {generateLoad ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white"></div>
                ) : (
                  "Generate"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default GenerateContent;
