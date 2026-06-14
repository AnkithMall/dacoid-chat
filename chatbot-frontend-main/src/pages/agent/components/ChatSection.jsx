import React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardFooter,
} from "@/components/ui/card";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/ui/menubar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, InfoIcon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EllipsisVertical } from "lucide-react";
import {
  ChatBubble,
  ChatBubbleAvatar,
  ChatBubbleMessage,
} from "@/components/ui/chat/chat-bubble";
import { cn } from "@/lib/utils";
import NoteModal from "./NoteModal";
import StarConvo from "./StarConvo";
import TranscriptDownload from "./TranscriptDownload";
import { ChatMessageList } from "@/components/ui/chat/chat-message-list";
import { ChatBubbleTimestamp } from "@/components/ui/chat/chat-bubble";
import axios from "@/api/axios";
import { useAuth } from "../../../components/AuthProvider";
import { useToast } from "@/hooks/use-toast";

const ChatSection = ({
  selectedThread,
  sendMessage,
  setSendMessage,
  msgLoad,
  boxes,
  handleCloseThread,
  handleDeleteThread,
  fetchThreads,
  loading,
  messagesEndRef,
  aiAgentLogo,
  cannedMessages,
}) => {
  const { toast } = useToast();
  const session = useAuth();
  const [showCannedMessages, setShowCannedMessages] = React.useState(false);
  const [selectedCannedMessageIndex, setSelectedCannedMessageIndex] =
    React.useState(-1);
  const [filteredCannedMessages, setFilteredCannedMessages] = React.useState(
    []
  );
  const [takeoverLoad, setTakeoverLoad] = React.useState(false);

  const handleSendMessage = async () => {
    if (!sendMessage) return;

    try {
      await axios.post(
        `/thread/${selectedThread.thread_id}/agent/message`,
        {
          message: sendMessage,
        },
        {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        }
      );
    } catch (error) {
      console.error("Error sending message:", error);
      toast({
        variant: "destructive",
        title: "Message Failed",
        description: "Could not send message. Please try again.",
      });
    } finally {
      setSendMessage("");
    }
  };

  const handleSendMessageChange = (e) => {
    const value = e.target.value;
    setSendMessage(value);

    if (value === "#" || value.startsWith("#")) {
      const triggerText = value.slice(1).toLowerCase();
      const filteredMessages = cannedMessages.filter((msg) =>
        msg.triggerText.toLowerCase().startsWith(triggerText)
      );
      setShowCannedMessages(filteredMessages.length > 0);
      setFilteredCannedMessages(filteredMessages);
      setSelectedCannedMessageIndex(-1);
    } else {
      setShowCannedMessages(false);
      setFilteredCannedMessages([]);
      setSelectedCannedMessageIndex(-1);
    }
  };

  const handleKeyDown = (e) => {
    if (showCannedMessages && filteredCannedMessages.length > 0) {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedCannedMessageIndex((prev) =>
            prev < filteredCannedMessages.length - 1 ? prev + 1 : 0
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedCannedMessageIndex((prev) =>
            prev > 0 ? prev - 1 : filteredCannedMessages.length - 1
          );
          break;
        case "Enter":
          if (selectedCannedMessageIndex !== -1) {
            e.preventDefault();
            insertCannedMessage(
              filteredCannedMessages[selectedCannedMessageIndex].message
            );
          }
          break;
        case "Escape":
          setShowCannedMessages(false);
          setFilteredCannedMessages([]);
          setSelectedCannedMessageIndex(-1);
          break;
        default:
          break;
      }
    }
  };

  const insertCannedMessage = (message) => {
    setSendMessage(message);
    setShowCannedMessages(false);
  };

  const handleAgentTakeover = async () => {
    setTakeoverLoad(true);
    try {
      const response = await axios.patch(
        `/thread/${selectedThread.account_id}/${selectedThread.asst_id}/${selectedThread.thread_id}/takeover/${session.user.user.id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        }
      );
      if (response.status === 200) {
        fetchThreads();
      }
    } catch (error) {
      console.error("Error during agent takeover:", error);
      toast({
        variant: "destructive",
        title: "Takeover Failed",
        description: "Could not takeover the thread. Please try again.",
      });
    } finally {
      setTakeoverLoad(false);
    }
  };

  return (
    <div className="h-[calc(100vh-57px)] col-span-4">
      {boxes.find((box) => box.id === selectedThread?.thread_id) ? (
        <div className="flex justify-center items-center text-xl h-full">
          This Chat is Floating
        </div>
      ) : (
        <Card className="h-full rounded-none flex flex-col justify-between ">
          <CardHeader className="text-base font-semibold flex flex-row justify-between items-center border-b h-[50px] py-1">
            <span>{selectedThread?.lead_name}</span>
            <div className="flex items-center gap-2">
              <NoteModal />
              <Menubar className="border-none shadow-none m-0 p-0">
                <MenubarMenu>
                  <MenubarTrigger>
                    <EllipsisVertical className="h-5 w-5" />
                  </MenubarTrigger>
                  <MenubarContent>
                    <MenubarItem onClick={handleCloseThread}>
                      Close Thread
                    </MenubarItem>
                    <MenubarItem onClick={handleDeleteThread}>
                      Delete Thread
                    </MenubarItem>
                    <MenubarItem>
                      <StarConvo fetchThreads={fetchThreads} />
                    </MenubarItem>
                    <MenubarItem>
                      <TranscriptDownload thread={selectedThread} />
                    </MenubarItem>
                  </MenubarContent>
                </MenubarMenu>
              </Menubar>
            </div>
          </CardHeader>

          <CardContent className="flex-1 pt-4 flex flex-col gap-4 h-[calc(100vh-57px-50px-50px)] overflow-y-scroll">
            <ChatMessageList
              className={`${
                loading
                  ? "flex justify-center items-center"
                  : "overflow-y-scroll"
              }`}
            >
              {loading ? (
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500" />
              ) : (
                selectedThread?.messages?.map((msg, idx) => (
                  <React.Fragment key={idx}>
                    {msg.role === "system" ? (
                      <Alert variant="warning" key={`alert-${idx}`}>
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>System</AlertTitle>
                        <AlertDescription
                          dangerouslySetInnerHTML={{
                            __html: msg.content,
                          }}
                        />
                      </Alert>
                    ) : msg.role === "embed-calendly" ? (
                      <div
                        key={`embed-${idx}`}
                        className="embed-container"
                        dangerouslySetInnerHTML={{ __html: msg.content }}
                      />
                    ) : (
                      <div className="flex flex-col" key={`chat-${idx}`}>
                        <ChatBubble
                          variant={msg.role === "user" ? "received" : "sent"}
                        >
                          {msg.role !== "user" && (
                            <ChatBubbleAvatar
                              fallback={msg.role}
                              src={aiAgentLogo}
                            />
                          )}
                          <div className="flex flex-col">
                            <ChatBubbleMessage
                              variant={
                                msg.role === "user" ? "received" : "sent"
                              }
                              dangerouslySetInnerHTML={{
                                __html: msg.content,
                              }}
                            />
                            <div className="flex justify-end flex-row gap-2">
                              <ChatBubbleTimestamp
                                timestamp={msg.created_at}
                                className={cn(
                                  msg.role === "user"
                                    ? "text-left"
                                    : "text-right"
                                )}
                              />
                            </div>
                          </div>
                        </ChatBubble>
                      </div>
                    )}
                  </React.Fragment>
                ))
              )}

              <div ref={messagesEndRef} />
            </ChatMessageList>
          </CardContent>

          <CardFooter className="border-t-2 flex justify-center py-4 px-4 h-14">
            {selectedThread?.agent?.id === "NA" ? (
              <Button
                onClick={handleAgentTakeover}
                className="bg-button_primary hover:bg-blue-700 w-full mx-2"
                disabled={takeoverLoad}
              >
                {takeoverLoad ? (
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500"></div>
                ) : (
                  "Takeover Chat"
                )}
              </Button>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!msgLoad && sendMessage.trim()) handleSendMessage();
                }}
                className="flex justify-center items-center w-full gap-2 relative"
                onKeyDown={handleKeyDown}
              >
                {showCannedMessages && filteredCannedMessages.length > 0 && (
                  <div className="absolute bottom-full left-0 w-full max-h-48 overflow-y-auto bg-white border rounded-lg shadow-lg mb-2 z-50">
                    {filteredCannedMessages.map((msg, index) => (
                      <div
                        key={index}
                        className={`p-2 hover:bg-gray-100 cursor-pointer border-b last:border-b-0 ${
                          index === selectedCannedMessageIndex
                            ? "bg-gray-200"
                            : ""
                        }`}
                        onClick={() => insertCannedMessage(msg.message)}
                      >
                        <span className="font-semibold text-gray-700">
                          {msg.triggerText}
                        </span>
                        :
                        <span className="text-gray-600 ml-2">
                          {msg.message}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <Input
                  placeholder="Type your message..."
                  value={sendMessage}
                  onChange={handleSendMessageChange}
                  className="flex-1"
                  disabled={
                    selectedThread?.status === "closed" ||
                    selectedThread?.agent?.id === "NA"
                  }
                />
                <Button
                  type="submit"
                  className="bg-button_primary hover:bg-blue-700 px-2"
                  disabled={
                    msgLoad ||
                    selectedThread?.status === "closed" ||
                    selectedThread?.agent?.id === "NA"
                  }
                >
                  Send
                </Button>
              </form>
            )}
          </CardFooter>
        </Card>
      )}
    </div>
  );
};

export default ChatSection;
