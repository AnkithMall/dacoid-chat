import React, { useState, useEffect, useRef, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "../supabaseClient";
import axios from "@/api/axios";
import { io } from "socket.io-client";
import { marked } from "marked";
import { 
  InfoIcon, 
  Mic, 
  Paperclip, 
  XIcon,
  Volume2,
  VolumeX,
  Minimize2,
  X
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  ChatBubble,
  ChatBubbleAvatar,
  ChatBubbleMessage,
} from "@/components/ui/chat/chat-bubble";
import { ChatMessageList } from "@/components/ui/chat/chat-message-list";
import { ChatInput } from "@/components/ui/chat/chat-input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import "./EmbedBot.css";
import { useParams } from "react-router-dom";
import Markdown from "react-markdown";
import { autoLinkMd } from "../utils/autoLinker";
import useTokenLimit from "../hooks/Tokens";
import { ChatBubbleTimestamp } from "../components/ui/chat/chat-bubble";
import { cn } from "@/lib/utils";
import { FaChevronDown, FaVolumeMute, FaVolumeUp } from "react-icons/fa";
import { FaX } from "react-icons/fa6";
import { RiSendPlane2Line } from "react-icons/ri";
import { UAParser } from "ua-parser-js";
import debounce from "lodash/debounce";

const EmbedBot = ({ isPreview }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [error, setError] = useState(null);
  const [currSession, setCurrSession] = useState(null);
  const { account_id, asst_id } = useParams();

  // Detect if this is an external embed
  const isExternalEmbed = new URLSearchParams(window.location.search).get('isExternalEmbed') == 'true';
  
  const [tempToken, setTempToken] = useState(() => {
    return sessionStorage.getItem(`token-${account_id}-${asst_id}`) || null;
  });
  const [thread_id, setThread_id] = useState(null);
  const threadIdRef = useRef(null);
  const tempTokenRef = useRef(null);

  useEffect(() => {
    threadIdRef.current = thread_id;
    tempTokenRef.current = tempToken;
  }, [thread_id, tempToken]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // useEffect(() => {
  //   const handleTabClose = (e) => {
  //     e.preventDefault();
  //     console.log("Thread_ID: ", threadIdRef.current);
  //     if (threadIdRef.current && tempTokenRef.current) {
  //       const url = `${
  //         import.meta.env.VITE_BASE_URL_BACKEND_SERVER
  //       }/api/thread/${
  //         threadIdRef.current
  //       }/tab_closed?token=${encodeURIComponent(tempTokenRef.current)}`;
  //       localStorage.setItem("lastBeaconLog", "Tab is closing...");
  //       localStorage.setItem("lastBeaconURL", url);
  //       const success = navigator.sendBeacon(url);
  //       localStorage.setItem("lastBeaconSuccess", success);
  //     } else {
  //       if (!threadIdRef.current) alert("No thread_id");
  //       if (!tempTokenRef.current) alert("No tempToken");
  //     }
  //   };

  //   if (thread_id && tempToken) {
  //     window.addEventListener("beforeunload", handleTabClose);
  //     return () => window.removeEventListener("beforeunload", handleTabClose);
  //   }
  // }, [thread_id, tempToken]);

  // Function to inject the Clarity tracking script
  const setupClarity = () => {
    if (!window.clarity) {
      (function (c, l, a, r, i, t, y) {
        c[a] =
          c[a] ||
          function () {
            (c[a].q = c[a].q || []).push(arguments);
          };
        t = l.createElement(r);
        t.async = 1;
        t.src = "https://www.clarity.ms/tag/" + i;
        y = l.getElementsByTagName(r)[0];
        y.parentNode.insertBefore(t, y);
      })(
        window,
        document,
        "clarity",
        "script",
        import.meta.env.VITE_CLARITY_PROJECT_ID
      );

      console.log("✅ Microsoft Clarity initialized");
    }
  };

  const defaultUserPicUrl =
    "https://sheccinhxsagprhgbzwh.supabase.co/storage/v1/object/public/bot_pictures/user.png";
  const defaultBotPicUrl =
    "https://sheccinhxsagprhgbzwh.supabase.co/storage/v1/object/public/bot_pictures/bot.jpg";
  const defaultAgentPicUrl =
    "https://sheccinhxsagprhgbzwh.supabase.co/storage/v1/object/public/bot_pictures/assitant.jpg";
  const [agentAvatar, setAgentAvatar] = useState(
    "https://sheccinhxsagprhgbzwh.supabase.co/storage/v1/object/public/bot_pictures/assitant.jpg"
  );
  const [themeColor, setThemeColor] = useState("#000000");
  const socket = useRef(null);

  // Initialize state with sessionStorage values if they exist
  const [showFullChat, setShowFullChat] = useState(() => {
    const savedState = sessionStorage.getItem(
      `chatOpen-${account_id}-${asst_id}`
    );
    return savedState ? JSON.parse(savedState) : false;
  });

  const [chatStarted, setChatStarted] = useState(() => {
    const savedState = sessionStorage.getItem(
      `chatStarted-${account_id}-${asst_id}`
    );
    return savedState ? JSON.parse(savedState) : false;
  });

  const [messages, setMessages] = useState(() => {
    const savedMessages = sessionStorage.getItem(
      `messages-${account_id}-${asst_id}`
    );
    return (!savedMessages || savedMessages == "undefined") ? [] : JSON.parse(savedMessages);
  });

  const [input, setInput] = useState("");

  const [settings, setSettings] = useState({});
  const [width, setWidth] = useState("700px");
  const [aiAgentLogo, setAiAgentLogo] = useState(
    "https://sheccinhxsagprhgbzwh.supabase.co/storage/v1/object/public/bot_pictures/assitant.jpg"
  );
  console.log("account_id:", account_id, "asst_id:", asst_id);

  //state and functions related to Token Limit
  const { creditCount, isLimitReached } = useTokenLimit(account_id);
  console.log("isLimitReached:", isLimitReached);
  // alert(`limit reached : ${isLimitReached} , token count : ${tokenCount}`)

  // const account = new URLSearchParams(location.search).get('account');
  // const asstId = new URLSearchParams(location.search).get('asst_id');
  const chatContainerRef = useRef(null);
  const [threadId, setThreadId] = useState(() => {
    return (!sessionStorage.getItem(`thread-${account_id}-${asst_id}`) || sessionStorage.getItem(`thread-${account_id}-${asst_id}`) == "undefined") ? "" : sessionStorage.getItem(`thread-${account_id}-${asst_id}`)
  });

  const [agent, setAgent] = useState(() => {
    try {
      const savedAgent = sessionStorage.getItem(`agent-${account_id}-${asst_id}`);
      return savedAgent ? JSON.parse(savedAgent) : {};
    } catch (error) {
      console.error("Error parsing agent data:", error);
      return {};
    }
  });

  const [msgLoad, setMsgLoad] = useState(false);
  const [isAgentOvered, setAgentTakeOver] = useState(() => {
    const savedState = sessionStorage.getItem(
      `agentTakeOver-${account_id}-${asst_id}`
    );
    return savedState ? JSON.parse(savedState) : false;
  });

  const [loading, setLoading] = useState(false);

  const [isMuted, setIsMuted] = useState(() => {
    const savedMuteState = sessionStorage.getItem(
      `isMuted-${account_id}-${asst_id}`
    );
    return savedMuteState ? JSON.parse(savedMuteState) : false;
  });

  const updateMuteState = (value) => {
    setIsMuted(value);
    sessionStorage.setItem(
      `isMuted-${account_id}-${asst_id}`,
      JSON.stringify(value)
    );
  };

  // Create functions to update state and sessionStorage simultaneously
  const updateShowFullChat = (value) => {
    setShowFullChat(value);
    sessionStorage.setItem(
      `chatOpen-${account_id}-${asst_id}`,
      JSON.stringify(value)
    );
  };

  const updateChatStarted = (value) => {
    setChatStarted(value);
    sessionStorage.setItem(
      `chatStarted-${account_id}-${asst_id}`,
      JSON.stringify(value)
    );
  };

  const updateMessages = (updater) => {
    setMessages((prev) => {
      const newMessages =
        typeof updater === "function" ? updater(prev) : updater;
      sessionStorage.setItem(
        `messages-${account_id}-${asst_id}`,
        JSON.stringify(newMessages)
      );
      return newMessages;
    });
  };

  const updateTempToken = (token) => {
    setTempToken(token);
    sessionStorage.setItem(`token-${account_id}-${asst_id}`, token);
  };

  const updateThreadId = (id) => {
    setThreadId(id);
    sessionStorage.setItem(`thread-${account_id}-${asst_id}`, id);
  };

  const updateAgent = (agentData) => {
    setAgent(agentData);
    sessionStorage.setItem(
      `agent-${account_id}-${asst_id}`,
      JSON.stringify(agentData)
    );
  };

  const updateAgentTakeOver = (value) => {
    setAgentTakeOver(value);
    sessionStorage.setItem(
      `agentTakeOver-${account_id}-${asst_id}`,
      JSON.stringify(value)
    );
  };

  const resetChat = () => {
    updateShowFullChat(false);
    updateChatStarted(false);
    updateMessages([]);
    setInput("");
    updateTempToken(null);
    setSettings({});
    updateThreadId("");
    updateAgent("");
    setMsgLoad(false);
    updateAgentTakeOver(false);

    // Clear all sessionStorage items related to this chat
    sessionStorage.removeItem(`chatOpen-${account_id}-${asst_id}`);
    sessionStorage.removeItem(`chatStarted-${account_id}-${asst_id}`);
    sessionStorage.removeItem(`messages-${account_id}-${asst_id}`);
    sessionStorage.removeItem(`token-${account_id}-${asst_id}`);
    sessionStorage.removeItem(`thread-${account_id}-${asst_id}`);
    sessionStorage.removeItem(`agent-${account_id}-${asst_id}`);
    sessionStorage.removeItem(`agentTakeOver-${account_id}-${asst_id}`);
    sessionStorage.removeItem(`isMuted-${account_id}-${asst_id}`);
  };

  const handleClose = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to close the chat?"
    );
    if (confirmed) {
      try {
        const response = await axios.patch(
          `/thread/${threadId}/close`,
          {},
          { headers: { Authorization: `Bearer ${tempToken}` } }
        );
        if (response.status === 200) {
          console.log("Thread closed successfully:", response.data);
        } else {
          console.error("Failed to close thread:", response);
        }
      } catch (error) {
        console.error("Error closing thread:", error);
      } finally {
        resetChat();
      }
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

  async function ensureStorageAccess() {
    if (
      navigator.userAgent.includes("Safari") &&
      document.hasStorageAccess &&
      !(await document.hasStorageAccess()) // Check if storage is NOT already accessible
    ) {
      try {
        await document.requestStorageAccess();
        console.log("✅ Storage access granted");
      } catch {
        console.warn("❌ Storage access denied");
      }
    }
  }

  // Initialize session and fetch bot settings on mount
  useEffect(() => {
    const initializeChat = async (retries = 3) => {
      setLoading(true);
      for (let attempt = 1; attempt <= retries; attempt++) {
        try {
          await ensureStorageAccess();

          // Check if we have an existing thread and valid token
          if (threadId && tempToken) {
            console.log("Resuming existing chat session");
            updateChatStarted(true);
            setLoading(false);
            return;
          }
          // if already signed in, and is valid token then use it
          const { data, error: sessionError } =
            await supabase.auth.getSession();
          const existingSession = data?.session;

          console.log("Auth response data:", data); // Debug log to see actual structure
          console.log("existingSession:", existingSession);

          // Initialize a session variable that we'll use throughout this function
          let sessionToUse = null;

          if (existingSession && existingSession.access_token) {
            console.log("Setting currSession:", existingSession);
            setCurrSession(existingSession);
            setError(sessionError);
            sessionToUse = existingSession; // Store for immediate use
          } else {
            // If no valid session exists, create a new anonymous session
            const {
              data: { session },
              error,
            } = await supabase.auth.signInAnonymously();
            setCurrSession(session);
            setError(error);
            sessionToUse = session; // Store for immediate use
          }

          if (error) {
            console.error("Error initializing anonymous session:", error);
            throw new Error("Auth error: " + error.message);
          } else {
            const currentDateTime = new Date().toLocaleString(
              navigator.language,
              {
                year: "numeric",
                month: "numeric",
                day: "numeric",
                hour: "numeric",
                minute: "numeric",
                second: "numeric",
              }
            );

            console.log("sessionToUse:", sessionToUse);
            // Add check to prevent errors if session is null
            if (!sessionToUse) {
              console.error(
                "Error: Session is undefined. Cannot proceed with API call."
              );
              setError({
                message:
                  "Authentication session is missing or invalid. Please refresh the page and try again.",
              });
              setLoading(false);
              return;
            }

            console.log("session:: ", sessionToUse);
            updateTempToken(sessionToUse.access_token);
            const parser = new UAParser();
            const result = parser.getResult();

            const clientDetails = {
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
              userAgent: navigator.userAgent,
              screenResolution: `${window.screen.width}x${window.screen.height}`,
              currentDateTime,
              browser: result.browser.name,
              os: result.os.name,
              device: result.device.type || "Desktop",
            };

            // Check again in case session is still undefined
            if (!sessionToUse || !sessionToUse.access_token) {
              console.error(
                "Error: Session access token is missing. Cannot make API call."
              );
              setError({
                message:
                  "Authentication failed. Please refresh the page and try again.",
              });
              setLoading(false);
              return;
            }

            console.log("session:: ", sessionToUse);
            updateTempToken(sessionToUse.access_token);

            try {
              console.log("Account id here is this",account_id);
              
              const response = await axios.post(
                "ai-services/openai/threads",
                {
                  metadata:{
                    account: account_id,
                    agent: { id: "NA" },
                    status: "created",
                    params: urlParams,
                    isPreview: true,
                    client_details: clientDetails,
                  },
                  asst_id: asst_id,
                },
                {
                  headers: {
                    Authorization: `Bearer ${sessionToUse.access_token}`,
                  },
                   params: {
                  account: account_id
                  }
                }
              );
              console.log("Thread created response:", response.data);
              setThread_id(response.data.thread_id);
              console.log("ThreadId recieved: ", response.data.thread_id);
              console.log("Response data: ", response.data);
              setThread_id(response.data.thread_id);
              console.log("Thread_ID 2: ", thread_id);
              // firstMEssage?
              if (response.data?.firstMessage) {
                console.log("first message ", response.data.firstMessage);
                updateMessages([
                  {
                    content: response.data.firstMessage,
                    role: "assistant",
                    created_at: new Date().toISOString(),
                  },
                ]);
              } else {
                console.log("No first message")
                updateMessages(response.data.messages);
              }
              updateThreadId(response.data.thread_id);
              updateChatStarted(true);
              break;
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
            } catch (err) {
              console.error(`Initialize attempt ${attempt} failed:`, err);
              if (attempt === retries) {
                alert("Failed to start chat. Please refresh the page.");
              } else {
                await new Promise((resolve) =>
                  setTimeout(resolve, 1000 * attempt)
                );
              }
            }
          }
        } catch (err) {
          console.error(`Initialize attempt ${attempt} failed:`, err);
          if (attempt === retries) {
            alert("Failed to start chat. Please refresh the page.");
          } else {
            await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
          }
        }
      }
      setLoading(false);
    };

    if (showFullChat && (!threadId || threadId === "")) {
      initializeChat();
    }
  }, [account_id, asst_id, showFullChat, threadId]);

  // Scroll chat to the bottom whenever a new message is added
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchSettings = async () => {
    console.log("Fetching settings... function");
    try {
      const settingsResponse = await axios.get(
        `/settings/${account_id}/${asst_id}`
      );
      console.log("bot setting ", settingsResponse);
      setSettings(settingsResponse.data);
      console.log("settings ", settingsResponse.data);
      if (settingsResponse.data.botSetting?.maximize || isPreview) {
        updateShowFullChat(true);
      }
      if (settingsResponse.data.botSetting.width) {
        setWidth(settingsResponse.data.botSetting.width);
      }
      if (settingsResponse.data.botSetting.colorTheme) {
        setThemeColor(settingsResponse.data.botSetting.colorTheme);
      }
      if (settingsResponse.data.botSetting.aiAgentLogo) {
        setAiAgentLogo(settingsResponse.data.botSetting.aiAgentLogo);
      }
    } catch (error) {
      console.error("Failed to fetch bot settings:", error);
    }
  };
  useEffect(() => {
    console.log("Fetching settings...");
    fetchSettings();
  }, []);

  // Handler for sending a message
  const handleSendMessage = useCallback(
    debounce(async () => {
      if (!isOnline) {
        alert("You are offline. Please reconnect to send messages.");
        return;
      }
      console.log(threadId," show me thread ID before calling sendMessage function Sahil saw")
      if (!threadId) {
        alert("Chat session not initialized. Please refresh the page.");
        return;
      }
      if (!isLimitReached) {
        if (input.trim() === "") return;
        const newMessage = {
          content: input,
          role: "user",
          created_at: new Date().toISOString(),
        };
        updateMessages((prev) => [...prev, newMessage]); // Functional update
        setInput("");
        setMsgLoad(true);
        try {
          console.log(threadId," => threadID");
          
          // setMessages((prevMessages) => [...prevMessages, newMessage]);
          await sendMessageToAPI(newMessage, threadId);
          console.log("Message sent 3:",newMessage.content);
          
        } catch (error) {
          setInput(newMessage.content);
          alert(
            error.message === "Network Error"
              ? "Network error. Please try again."
              : "Failed to send message. Please try again."
          );
        } finally {
          setMsgLoad(false);
        }
      }
    }, 300),
    [input, isLimitReached, threadId, tempToken, isOnline]
  );

  // Function to send message to the backend (adjust API route as needed)
  const sendMessageToAPI = async (message, threadId, retries = 3) => {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        if(!threadId){
          throw new Error("threadID not found: sahil saw");
        }
        const response = await axios.post(
          `/ai-services/openai/threads/${threadId}/messages`,
          {
            // message: message.content,
            content: message.content, 
            role: 'user'             
            // apiKey: optional_api_key  // Optional
          },
          {

            headers: { Authorization: `Bearer ${tempToken}` }
            //timeout: 60000*3,

          }
        );
        console.log("incoming response",response)
        if (response?.data?.assistantResponse?.content) {
          console.log("chat message",response?.data?.assistantResponse?.content);
          updateMessages((prev) => [
            ...prev,
            {
              content: response?.data?.assistantResponse?.content,
              role: "assistant",
              input_tokens: response?.data?.usage?.input_tokens ?? 0,
              output_tokens: response?.data?.usage?.output_tokens ?? 0,
              total_tokens: response?.data?.usage?.total_tokens ?? 0,
              created_at: new Date().toISOString(),
            },
          ]);
          console.log("Message sent 4:",response.data.assistantResponse.content);
          
        }
        return;
      } catch (error) {
        if (
          (error.code === "ECONNABORTED" ||
            error.message === "Network Error") &&
          attempt < retries
        ) {
          await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
        } else {
          throw error;
        }
      }
    }
    throw new Error("Failed after retries");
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

    const hasEmbed = messages?.some((msg) => msg.role === "embed-calendly");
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
      //withCredentials: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    if (threadId) {
      socket.current.emit("join", `thread-${threadId}`);
    }

    socket.current.on("predefined_msg", (message) => {
      console.log("Event triggered: ", message);
      if (!message?.message?.content || message.message.content.trim() === "") {
        console.warn("Received empty message, ignoring...");
        return; // Exit early if the message is empty
      }
      const updatedMessages = [
        ...messages,
        {
          content: message.message.content,
          role: "assistant",
          created_at: message.message.created_at || new Date().toISOString(),
        },
      ];

      console.log("Msg => ",message)
      updateMessages(updatedMessages);

    });

    socket.current.on("system_msg", (message) => {
      const updatedMessages = [...messages, message.message];
      updateMessages(updatedMessages);
      updateAgentTakeOver(true);
      console.log("system =", message);
      const agt = settings.agents.find((a) => a.id === message.data.agent);
      updateAgent(agt);
      if (agt && agt.avatar) {
        setAgentAvatar(agt.avatar);
      }
    });

    socket.current.on("tool_submit", (msg) => {
      console.log("Tool Submitted ", msg);
      if (msg.tool_name === "calendly_book") {
        const calendly = `
                    <div class="calendly-inline-widget" data-url="${msg.data.book_link}" style="min-width:120px;height:700px;"></div>
                    `;
        const updatedMessages = [
          ...messages,
          { role: "embed-calendly", content: calendly },
        ];
        updateMessages(updatedMessages);
        loadCalendlyScript();
      }
    });

    return () => {
      socket.current.disconnect();
    };
  }, [threadId, messages, settings.agents]);

  const previousMessages = useRef(messages);
  useEffect(() => {
    if (messages?.length > previousMessages?.current.length) {
      const lastMessage = messages[messages?.length - 1];

      if (
        !isMuted &&
        (lastMessage.role === "assistant" || lastMessage.role === "system")
      ) {
        const audio = new Audio("/message-alert.mp3");
        audio.play().catch((error) => {
          console.log("Audio playback failed:", error);
        });
      }
    }

    previousMessages.current = messages;
  }, [messages, isMuted]);

  // Inject Clarity script on mount
  useEffect(() => {
    if (
      import.meta.env.VITE_CLARITY_PROJECT_ID &&
      import.meta.env.VITE_CLARITY_ACCOUNT_ID === account_id
    ) {
      setupClarity();
    }
  }, [account_id]);

  useEffect(() => {
    console.log("Updated Thread_ID: ", thread_id);
  }, [thread_id]);

  return (
    <div className="fixed inset-0 flex items-end justify-end h-screen w-screen">
      {!showFullChat ? (
        <button
          onClick={() => updateShowFullChat(true)}
          className="w-16 h-16 rounded-full shadow-lg bg-white flex items-center justify-center overflow-hidden hover:shadow-xl transition-shadow duration-200 m-4"
        >
          <img
            src={settings?.botSetting?.botAvatar || aiAgentLogo}
            alt="Bot Avatar"
            className="w-full h-full object-cover"
          />
        </button>
      ) : (
        <div
          className="flex flex-col bg-white w-full h-full"
        >
          {/* Header */}
          <div
            className="relative flex items-center justify-between p-4 border-b"
            style={{ backgroundColor: themeColor }}
          >
            <div className="flex items-center gap-3">
              <img
                src={settings?.botSetting?.botAvatar || aiAgentLogo}
                alt="Bot Avatar"
                className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
              />
              <div>
                <h4 className="font-semibold text-white text-sm">
                  {settings?.botSetting?.companyName}
                </h4>
                <p className="text-white/80 text-xs">Online</p>
              </div>
            </div>

            {/* Control buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => updateMuteState(!isMuted)}
                className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-all duration-200"
                {...(!isExternalEmbed ? { title: isMuted ? "Unmute notifications" : "Mute notifications" } : {})}
              >
                {isMuted ? (
                  <VolumeX className="h-5 w-5" />
                ) : (
                  <Volume2 className="h-5 w-5" />
                )}
              </button>
              <button
                onClick={() => updateShowFullChat(false)}
                className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-all duration-200"
              >
                <Minimize2 className="h-5 w-5" />
              </button>
              <button
                onClick={handleClose}
                className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-all duration-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Chat Container */}
          <div className="flex-1 flex flex-col h-0 bg-white">
            <ChatMessageList
              ref={chatContainerRef}
              className="flex-1 overflow-y-auto px-6 py-4 space-y-4"
            >
              {loading ? (
                <ChatBubble variant="received" className="my-2">
                  <ChatBubbleAvatar
                    fallback="assistant"
                    src={isAgentOvered ? agentAvatar : aiAgentLogo}
                    className="w-8 h-8"
                  />
                  <div className="flex flex-col">
                    <ChatBubbleMessage isLoading />
                  </div>
                </ChatBubble>
              ) : messages?.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 py-8">
                  <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={themeColor}
                      strokeWidth="2"
                      className="w-10 h-10"
                    >
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                  </div>
                  <div className="text-center">
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">
                      {settings?.botSetting?.previewTitle || "Ready to connect with us?"}
                    </h2>
                    <p className="text-sm text-gray-600">
                      {settings?.botSetting?.previewDescription ||
                        "Start the conversation to receive assistance or ask questions."}
                    </p>
                  </div>
                </div>
              ) : (
                messages?.map((msg, idx) => (
                  <React.Fragment key={idx}>
                    {msg.role === "system" ? (
                      <Alert variant="warning" className="my-2">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>System</AlertTitle>
                        <AlertDescription
                          dangerouslySetInnerHTML={{
                            __html: msg.content,
                          }}
                        />
                      </Alert>
                    ) : (
                      <div className="flex flex-col mb-4">
                        <ChatBubble
                          variant={msg.role === "user" ? "sent" : "received"}
                          className="my-2 max-w-[80%]"
                        >
                          {msg.role !== "user" && (
                            <ChatBubbleAvatar
                              fallback={msg.role}
                              src={
                                msg.role === "assistant"
                                  ? agent?.avatar || aiAgentLogo
                                  : settings.botSetting?.agentPhoto ||
                                    defaultAgentPicUrl
                              }
                              className="w-8 h-8"
                            />
                          )}
                          <ChatBubbleMessage
                            variant={msg.role === "user" ? "sent" : "received"}
                            className="px-2"
                            dangerouslySetInnerHTML={{
                              __html: marked.parse(msg.content),
                            }}
                            isExternalEmbed={isExternalEmbed}
                            tokenCount={msg.total_tokens}
                            inputTokens={msg.input_tokens}
                            outputTokens={msg.output_tokens}
                          />
                        </ChatBubble>
                        <div className={`flex flex-row gap-2 ${msg.role === "user" ? "justify-end" : "justify-start ml-10"}`}>
                          <ChatBubbleTimestamp
                            timestamp={msg.created_at}
                            className="text-xs text-gray-500"
                          />
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                ))
              )}

              {msgLoad && (
                <ChatBubble variant="received" className="my-2">
                  <ChatBubbleAvatar
                    fallback="assistant"
                    src={isAgentOvered ? agentAvatar : aiAgentLogo}
                    className="w-8 h-8"
                  />
                  <div className="flex flex-col">
                    <ChatBubbleMessage isLoading />
                  </div>
                </ChatBubble>
              )}
            </ChatMessageList>

            {/* Message input */}
            <div className="border-t bg-white">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="relative flex items-center gap-2 p-4 bg-white"
              >
                <div className="flex-1 relative">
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
                    className="w-full min-h-12 pl-4 pr-12 rounded-full border-2 border-gray-200 focus:border-blue-500 focus:ring-0 bg-gray-50 placeholder:text-gray-400"
                    enterKeyHint="send"
                    role="textbox"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full hover:scale-105 transition-transform"
                    style={{ backgroundColor: themeColor }}
                    disabled={msgLoad || loading || isLimitReached}
                  >
                    <RiSendPlane2Line className="size-5 text-white" />
                    <span className="sr-only">Send message</span>
                  </Button>
                </div>
              </form>
            </div>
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

export default EmbedBot;
