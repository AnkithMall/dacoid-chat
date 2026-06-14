import React, { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/supabaseClient";
import axios from "@/api/axios";
import { io } from "socket.io-client";
import { CircleMinus, CircleX, Mic, Paperclip, XIcon } from "lucide-react";
import {
  ChatBubble,
  ChatBubbleAvatar,
  ChatBubbleMessage,
  ChatBubbleTimestamp,
} from "@/components/ui/chat/chat-bubble";
import { ChatMessageList } from "@/components/ui/chat/chat-message-list";
import { ChatInput } from "@/components/ui/chat/chat-input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, MinusCircleIcon } from "lucide-react";
import "@/pages/EmbedBot.css";
import { useParams } from "react-router-dom";
import Markdown from "react-markdown";
import { autoLinkMd } from "@/utils/autoLinker";
import useTokenLimit from "@/hooks/Tokens";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { RiSendPlane2Line } from "react-icons/ri";
import { FaChevronDown, FaX } from "react-icons/fa6";
import { UAParser } from "ua-parser-js";

// import {supabase} from '@/supabaseClient';
const Preview = () => {
  const { toast } = useToast();
  const defaultUserPicUrl =
    "https://sheccinhxsagprhgbzwh.supabase.co/storage/v1/object/public/bot_pictures/user.png";
  const defaultBotPicUrl =
    "https://sheccinhxsagprhgbzwh.supabase.co/storage/v1/object/public/bot_pictures/bot.jpg";
  const defaultAgentPicUrl =
    "https://sheccinhxsagprhgbzwh.supabase.co/storage/v1/object/public/bot_pictures/assitant.jpg";
  const [agentAvatar, setAgentAvatar] = useState(
    "https://sheccinhxsagprhgbzwh.supabase.co/storage/v1/object/public/bot_pictures/assitant.jpg"
  );
  const socket = useRef(null);
  const [showFullChat, setShowFullChat] = useState(false);
  const [chatStarted, setChatStarted] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [tempToken, setTempToken] = useState(null);
  const [settings, setSettings] = useState({});
  const { account_id, asst_id } = useParams();
  const [width, setWidth] = useState("700px");
  const [aiAgentLogo, setAiAgentLogo] = useState(
    "https://sheccinhxsagprhgbzwh.supabase.co/storage/v1/object/public/bot_pictures/assitant.jpg"
  );
  console.log("account_id:", account_id, "asst_id:", asst_id);

  const { tokenCount, addTokens, isLimitReached } = useTokenLimit(account_id);
  //state and functions related to Token Limit
  // Example: Limit set to 100 tokens

  // const account = new URLSearchParams(location.search).get('account');
  // const asstId = new URLSearchParams(location.search).get('asst_id');
  const chatContainerRef = useRef(null);
  const [threadId, setThreadId] = useState("");
  const [agent, setAgent] = useState("");
  const [msgLoad, setMsgLoad] = useState(false);
  const [isAgentOvered, setAgentTakeOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const resetChat = () => {
    setShowFullChat(false);
    setChatStarted(false);
    setMessages([]);
    setInput("");
    setTempToken(null);
    setSettings({});
    setThreadId("");
    setAgent("");
    setMsgLoad(false);
    setAgentTakeOver(false);
  };

  const [botLogo, setBotLogo] = useState("./icons/default-bot-logo.png");
  const [themeColor, setThemeColor] = useState("#6F9DFF");
  const [companyName, setCompanyName] = useState("");
  const [position, setPosition] = useState("bottom-right");
  const [botIconEnabled, setBotIconEnabled] = useState(false);
  const fetchBotSettings = async (account_id, asst_id, access_token) => {
    try {
      const response = await axios.get(
        `/settings/${account_id}/${asst_id}`,
        {}
      );
      if (response.status === 200) {
        const settings = response.data.botSetting;
        console.log("Received Bot Settings = ", settings);
        setBotLogo(settings?.botPhoto || "./icons/default-bot-logo.png");
        setThemeColor(settings?.colorTheme || "#6F9DFF");
        setCompanyName(settings?.companyName);
        setBotIconEnabled(settings?.maximize);
        setPosition(settings?.position);
        setAiAgentLogo(
          settings?.aiAgentLogo ||
            "https://sheccinhxsagprhgbzwh.supabase.co/storage/v1/object/public/bot_pictures/assitant.jpg"
        );
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch bot settings",
        variant: "destructive",
      });
      console.error("Error fetching bot settings:", error);
    }
  };

  const handleClose = () => {
    const confirmed = window.confirm(
      "Are you sure you want to close the chat?"
    );
    if (confirmed) {
      resetChat();
    }
  };

  const getAllUrlParams = () => {
    const params = new URLSearchParams(window.location.search);
    const paramObj = {};

    for (const [key, value] of params.entries()) {
      paramObj[key] = value;
    }

    return paramObj;
  };

  const urlParams = getAllUrlParams();
  console.log(urlParams);

  // Initialize session and fetch bot settings on mount
  useEffect(() => {
    const initializeChat = async () => {
      setLoading(true);
      try {
        //const { data: { session }, error } = await supabase.auth.signInAnonymously();
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();
        if (error) {
          console.error("Error initializing anonymous session:", error);
        } else {
          setTempToken(session.access_token);
          const currentDateTime = new Date().toLocaleString(
            navigator.language,
            {
              year: "numeric",
              month: "short", // "Jan", "Feb", etc.
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
              hour12: true, // Ensures AM/PM format
            }
          );

          console.log(currentDateTime); // Example: "Jan 2, 2025, 3:00 PM"

          const parser = new UAParser();
          const result = parser.getResult();

          const clientDetails = {
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            // locale: navigator.language,
            userAgent: navigator.userAgent,
            screenResolution: `${window.screen.width}x${window.screen.height}`,
            // currentDate: new Date().toLocaleDateString(navigator.language),
            // currentTime: new Date().toLocaleTimeString(navigator.language)
            // IP will be captured by backend
            currentDateTime,
            browser: result.browser.name,
            os: result.os.name,
            device: result.device.type || "Desktop",
          };
          const response = await axios.post(
            "/thread/run",
            {
              account: account_id,
              agent: { id: "NA" },
              asst_id: asst_id,
              status: "created",
              params: urlParams,
              client_details: clientDetails,
            },
            {
              headers: { Authorization: `Bearer ${session.access_token}` },
            }
          );
          setMessages(response.data.messages);
          setThreadId(response.data.thread_id);
          setChatStarted(true);

          // // Fetch bot settings
          // const settingsResponse = await axios.get(`/bot-settings/${account}/${asstId}`, {
          //     headers: { 'Authorization': `Bearer ${session.access_token}` }
          // });
          // console.log("bot setting ", settingsResponse);
          // setBotSettings(settingsResponse.data);

          // // Fetch account settings
          // const accSettingsRes = await axios.get(`/account-settings/${account}`, {
          //     headers: { 'Authorization': `Bearer ${session.access_token}` }
          // });
          // console.log("account setting ", accSettingsRes);
          // setAccountSettings(accSettingsRes.data);
        }
      } catch (err) {
        console.error("Failed to start chat or fetch bot settings:", err);
      }
      setLoading(false);
    };
    if (!threadId || threadId === "") {
      chatStarted && initializeChat();
    }
    if (account_id && asst_id) {
      fetchBotSettings(account_id, asst_id);
    }
  }, [account_id, asst_id, chatStarted]);

  // Scroll chat to the bottom whenever a new message is added
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchSettings = async () => {
    try {
      const settingsResponse = await axios.get(
        `/settings/${account_id}/${asst_id}`
      );
      console.log("bot setting ", settingsResponse);
      setSettings(settingsResponse.data);
      if (
        settingsResponse.data.botSetting.botPhoto &&
        settingsResponse.data.botSetting.botPhoto !== ""
      ) {
        setBotLogo(settingsResponse.data.botSetting.botPhoto);
      }
      if (settingsResponse.data.botSetting.maximize) {
        setShowFullChat(true);
      }
      if (settingsResponse.data.botSetting.width) {
        setWidth(settingsResponse.data.botSetting.width);
      }
    } catch (error) {
      console.error("Failed to fetch bot settings:", error);
    }
  };
  useEffect(() => {
    fetchSettings();
  }, []);

  // Handler for sending a message
  const handleSendMessage = async () => {
    console.log("isLimitReached", isLimitReached);
    if (!isLimitReached) {
      if (input.trim() === "") return;
      const newMessage = {
        content: input,
        role: "user",
        created_at: new Date().toISOString(),
      };
      setMessages((prevMessages) => [...prevMessages, newMessage]);
      setInput("");
      setMsgLoad(true);
      await sendMessageToAPI(newMessage);
      setMsgLoad(false);
    }
  };

  // Function to send message to the backend (adjust API route as needed)
  const sendMessageToAPI = async (message) => {
    try {
      const response = await axios.post(
        `/thread/${threadId}/message`,
        {
          message: message.content,
        },
        {
          headers: { Authorization: `Bearer ${tempToken}` },
        }
      );
      if (response.data.response) {
        setMessages((prev) => [
          ...prev,
          {
            content: response.data.response,
            role: "assistant",
            created_at: new Date().toISOString(),
          },
        ]);
        console.log("Message sent 5:",response.data.response)
      }
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  const loadCalendlyScript = () => {
    if (
      !document.querySelector(
        'script[src="https://assets.calendly.com/assets/external/widget.js"]'
      )
    ) {
      const script = document.createElement("script");
      script.src = "https://assets.calendly.com/assets/external/widget.js";
      script.async = true;
      document.body.appendChild(script);
      script.onload = () => console.log("Calendly script loaded");
    }
  };
  //console.log("Cale ", messageList);
  useEffect(() => {
    // Check if any "embed" role exists in the message list

    const hasEmbed = messages.some((msg) => msg.role === "embed-calendly");
    if (hasEmbed) {
      const script = document.createElement("script");
      script.src = "https://assets.calendly.com/assets/external/widget.js";
      script.async = true;
      document.body.appendChild(script);
      script.onload = () => {
        console.log("Calendly widget loaded");
      };
    }
  }, [messages]);
  // Socket initialization
  useEffect(() => {
    socket.current = io(import.meta.env.VITE_BASE_URL_BACKEND_SERVER, {
      transports: ["websocket"],
      withCredentials: true,
    });

    if (threadId) {
      socket.current.emit("join", `thread-${threadId}`);
    }

    socket.current.on("agent_msg", (message) => {
      setMessages((prev) => [...prev, message.message]);
    });
    socket.current.on("predefined_msg", (message) => {
      setMessages((prev) => [...prev, message.message]);
    });
    socket.current.on("system_msg", (message) => {
      setMessages((prev) => [...prev, message.message]);
      setAgentTakeOver(true);
      console.log("system =", message);
      const agt = settings.agents.find((a) => a.id === message.data.agent);
      setAgent(agt);
      if (agt.avatar) {
        setAgentAvatar(agt.avatar);
      }
    });

    socket.current.on("tool_submit", (msg) => {
      console.log("Tool Submitted ", msg);
      if (msg.tool_name === "calendly_book") {
        const calendly = `
                    <div class="calendly-inline-widget" data-url="${msg.data.book_link}" style="min-width:120px;height:700px;"></div>
                    `;
        setMessages((prev) => [
          ...prev,
          { role: "embed-calendly", content: calendly },
        ]);
        loadCalendlyScript();
      }
    });
    return () => {
      socket.current.disconnect();
    };
  }, [threadId]);
  const lightenColor = (hex, percent) => {
    let num = parseInt(hex.slice(1), 16),
      amt = Math.round(2.55 * percent),
      r = (num >> 16) + amt,
      g = ((num >> 8) & 0x00ff) + amt,
      b = (num & 0x0000ff) + amt;

    return `#${(
      0x1000000 +
      (r < 255 ? r : 255) * 0x10000 +
      (g < 255 ? g : 255) * 0x100 +
      (b < 255 ? b : 255)
    )
      .toString(16)
      .slice(1)}`;
  };
  return (
    <div
      className="flex justify-center items-center flex-col h-screen bg-gray-100 gap-4"
      style={{ backgroundColor: lightenColor(themeColor, 70) }}
    >
      {/* {isLimitReached && (
        <div className="border-red-500 border text-red-500 py-2 px-8 rounded-lg bg-red-50">
          Account Limit Reached
        </div>
      )} */}

      {!chatStarted ? (
        <Button
          style={{ backgroundColor: themeColor }}
          onClick={() => setChatStarted(true)}
          className="bg-blue-500 text-white px-6 py-3 rounded-md shadow-md"
          disabled={isLimitReached}
        >
          Start Preview
        </Button>
      ) : (
        <div
          className="flex flex-col bg-white w-full max-w-[90%] h-4/5 border border-gray-200 rounded-2xl shadow-md relative"
          style={{ backgroundColor: themeColor }}
        >
          {/* Chat Header */}
          <div
            style={{ backgroundColor: themeColor }}
            className="flex items-center justify-between p-4  border-gray-200 rounded-2xl relative"
          >
            <div className="flex-1 flex flex-col items-center text-center justify-center">
              {/* Logo Container */}
              <div className="relative flex items-center mb-2">
                <img
                  src={aiAgentLogo || botLogo}
                  alt="Bot Avatar"
                  className="w-12 h-12 rounded-full border-2 border-gray-300 bg-white"
                />
                <img
                  src={botLogo}
                  alt="Bot Logo"
                  className="w-12 h-12 rounded-full absolute left-7 border-2 border-gray-300 bg-white"
                />
              </div>
              <h4 className="font-medium text-black text-center pl-5 text-base w-full">
                {companyName}
              </h4>
            </div>
            <div className="flex items-center gap-4 absolute right-4">
              <button onClick={() => setChatStarted(false)} className="">
                <FaChevronDown className="w-5 h-5" />
              </button>
              <button onClick={handleClose} className="">
                <FaX className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="flex-1 flex flex-col h-0 bg-white rounded-t-2xl border-b">
            {/* Chat Message List */}
            <ChatMessageList
              ref={chatContainerRef}
              className="flex-grow overflow-y-auto p-4 rounded-t-2xl bg-white"
            >
              {loading ? (
                <ChatBubble variant="received">
                  <ChatBubbleAvatar
                    fallback="assistant"
                    src={isAgentOvered ? agentAvatar : aiAgentLogo}
                  />
                  <div className="flex flex-col">
                    <ChatBubbleMessage isLoading />
                  </div>
                </ChatBubble>
              ) : (
                messages.map((msg, idx) => (
                  <React.Fragment key={idx}>
                    {msg.role === "system" ? (
                      <Alert variant="warning">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>System</AlertTitle>
                        <AlertDescription
                          dangerouslySetInnerHTML={{
                            __html: msg.content,
                          }}
                        />
                      </Alert>
                    ) : (
                      <div className="flex flex-col                                                                                         ">
                        <ChatBubble
                          variant={msg.role === "user" ? "sent" : "received"}
                        >
                          {msg.role !== "user" && (
                            <ChatBubbleAvatar
                              src={
                                msg.role === "assistant"
                                  ? agent?.avatar || aiAgentLogo
                                  : settings.botSetting?.agentPhoto ||
                                    defaultAgentPicUrl
                              }
                            />
                          )}
                          <ChatBubbleMessage
                            variant={msg.role === "user" ? "sent" : "received"}
                            className="px-2"
                            dangerouslySetInnerHTML={{
                              __html: msg.content,
                            }}
                          />
                        </ChatBubble>
                        <ChatBubbleTimestamp
                          timestamp={msg.created_at}
                          className={cn(
                            "text-xs text-gray-500 mt-1",
                            msg.role === "user"
                              ? "self-end mr-2"
                              : "self-start ml-12"
                          )}
                        />
                      </div>
                    )}
                  </React.Fragment>
                ))
              )}
              {msgLoad && (
                <ChatBubble variant="received">
                  <ChatBubbleAvatar
                    fallback="bot"
                    src={isAgentOvered ? agentAvatar : aiAgentLogo}
                  />
                  <div className="flex flex-col">
                    <ChatBubbleMessage isLoading />
                  </div>
                </ChatBubble>
              )}
            </ChatMessageList>
            {/* Chat Input */}
            <form
              className="relative rounded-lg border bg-background focus-within:ring-1 focus-within:ring-ring p-1 m-4 border-t border-gray-200"
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
            >
              <ChatInput
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                disabled={isLimitReached}
                placeholder="Type your message here..."
                className="min-h-12 resize-none rounded-lg bg-background border-0 p-3 shadow-none focus-visible:ring-0"
              />
              <div className="flex items-center p-3 pt-0">
                <Button
                  type="submit"
                  size="sm"
                  className="ml-auto"
                  style={{ backgroundColor: themeColor }}
                  disabled={isLimitReached}
                >
                  <RiSendPlane2Line className="size-4" />
                  Send
                </Button>
              </div>
            </form>
          </div>
          <div className="flex items-center justify-center p-2 bg-white border-t">
            <span className="text-sm font-medium" style={{ color: themeColor }}>
              Powered by Dacoid
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  disk: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    border: "none",
    outline: "none",
    boxShadow: "0 3px 6px rgba(0,0,0,0.16), 0 3px 6px rgba(0,0,0,0.23)",
    cursor: "pointer",
  },
  logo: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: "50%",
  },
  agentLogo: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    objectFit: "cover",
  },
  closeButton: {
    marginLeft: "auto",
    cursor: "pointer",
    border: "none",
    outline: "none",
    backgroundColor: "transparent",
  },
  iconButton: {
    cursor: "pointer",
    border: "none",
    outline: "none",
    backgroundColor: "transparent",
  },
};

export default Preview;
