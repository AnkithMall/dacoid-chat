import { Input } from "@/components/ui/input";
import { CreditCard } from "lucide-react";
import api from '@/api/axios';
import {
  Search,
  EllipsisVertical,
  Trash2,
  Plus,
  SendHorizonal,
  LoaderPinwheel,
  AlertCircle,
  X,
  XIcon,
  PenLine,
  PencilRuler,
  PencilRulerIcon,
  Eye,
  CodeXml,
  Pen,
  BookOpenText,
  InfoIcon,
  FormInput,
  Copy,
  RefreshCw,
  Clock,
  Globe,
  Code,
  FileJson,
  Activity,
  Zap,
  CheckCircle2,
} from "lucide-react";
import React, { useEffect, useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar";
import { useToast } from "@/hooks/use-toast";
import { handleAction } from "@/components/actionHandlers";
import Markdown from "react-markdown";
import ReactMarkdown from "react-markdown";
//import { autoLinkMd } from "react-markdown-autolink";
import rehypeRaw from "rehype-raw";
import { autoLinkMd } from "../../utils/autoLinker";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";

import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import axios from "@/api/axios";
import { io } from "socket.io-client";
import { useAuth } from "../../components/AuthProvider";
import {
  ChatBubble,
  ChatBubbleAvatar,
  ChatBubbleMessage,
} from "@/components/ui/chat/chat-bubble";
import { ChatMessageList } from "@/components/ui/chat/chat-message-list";
import UploadFile from "../../components/custom_ui/UploadFile";
import { Cross2Icon, DotsVerticalIcon } from "@radix-ui/react-icons";
import ActionsDialog from "@/components/ActionsDialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import CreateChatbotForm from "../../components/forms/CreateChatbotForm";
import EditChatbotForm from "../../components/forms/EditChatbotForm";
import { Paperclip, Mic, CornerDownLeft } from "lucide-react";
import { ChatInput } from "@/components/ui/chat/chat-input";
import CustomizeForm from "../../components/forms/CustomizeForm";
import useTokenLimit from "../../hooks/Tokens";
import { ChatBubbleTimestamp } from "../../components/ui/chat/chat-bubble";
import { cn } from "../../lib/utils";
import { RiAttachment2, RiSendPlane2Line } from "react-icons/ri";
import { PiSmileyLight } from "react-icons/pi";
import { UAParser } from "ua-parser-js";
import KnowledgeBase from "./components/KnowledgeBase";
import FAQSection from "./components/FAQSection";
import PastVersionsDrawer from "./components/PastVersionsDrawer";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSidebar } from "@/components/ui/sidebar";
import FormsAndParameters from "./components/FormsAndParameters";

const ChatBotsDuplicate = () => {
  const { toast } = useToast();
  const session = useAuth();
  const { accounts, selectedAccount,user } = useAuth();
  const { setOpen } = useSidebar();

  //customize states
  const [showCustomize, setShowCustomize] = useState(false);
  const [activeTab, setActiveTab] = useState("edit");
  const [drawerActiveTab, setDrawerActiveTab] = useState("preview");

  // Effect to close sidebar when customize tab is active
  useEffect(() => {
    if (activeTab === "customize") {
      setOpen(false);
    }
  }, [activeTab, setOpen]);

  //action states
  const [showActionButton, setShowActionButton] = useState(false);
  //const [actionButtonProps, setActionButtonProps] = useState({});
  const [actionButtons, setActionButtons] = useState([]);
  const [actionButtonsBuffer, setActionButtonsBuffer] = useState([]);

  const [actions, setActions] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [parameters, setParameters] = useState([]);
  const [reqParams, setReqParams] = useState({});
  const [isFormEnabled, setIsFormEnabled] = useState(false);

  const handleChange = (key, value) => {
    setReqParams((prev) => ({ ...prev, [key]: value }));
  };

  // Fetch actions from the API
  const fetchActions = async (asst_id) => {
    try {
      const response = await axios.get(`/actions/find-by-asst/${asst_id}`);
      const data = response.data;
      console.log("actions ", data);
      setActions(data);
    } catch (error) {
      console.error("Error fetching actions:", error);
    }
  };
  const handleDelete = async (id) => {
    // Optionally, you can also call an API to delete the action from the server
    const response = await axios.delete(`/actions/delete-action/${id}`);
    if (response.status === 200) {
      toast({ variant: "destructive", title: "Deleted Successfully" });
      console.log("Action deleted successfully:", response);
      // Filter out the action with the given id
      const updatedActions = actions.filter((action) => action._id !== id);
      setActions(updatedActions);
    }
  };
  const actionSendMessage = (message) => {
    handleSendMessage(message);
  };

  //console.log("current session ", session);
  //console.log("current account ",selectedAccount);

  const socket = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const messagesEndRef = useRef(null);
  const calendlyRef = useRef(null);
  const searchParams = new URLSearchParams(location.search);

  const [isActionsDialogOpen, setIsActionsDialogOpen] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  //chat bot states
  const [prevAccountId, setPrevAccountId] = useState(null);
  const [chatbotList, setChatbotList] = useState([]);
  const [isEmpty, setIsEmpty] = useState(true);
  const [selectedChatbot, setSelectedChatbot] = useState({});
  const [loading, setLoading] = useState(false);

  //form states
  const [functions, setFunctions] = useState([
    {
      name: "",
      function_type: "",
      description: "",
      fields: {},
      url: "",
      variables: [{ variableName: "", variableDescription: "" }],
    },
  ]);
  const [firstMessage, setFirstMessage] = useState("");
  const [suggestions, setSuggestions] = useState([{ suggestion: "" }]);
  const [chatbotName, setChatbotName] = useState("");
  const [chatbotDesc, setChatbotDesc] = useState("");
  const [chatbotModel, setChatbotModel] = useState("");

  const [saveLoad, setSaveLoad] = useState(false);

  //state and functions related to Token Limit
  const { creditCount, isLimitReached } = useTokenLimit();

  //chat prev states
  const [startPrev, setStartPrev] = useState(false);
  const [thread, setThread] = useState(searchParams.get("thread_id"));

  const [messageList, setMessageList] = useState([]);
  const [sendMessage, setSendMessage] = useState("");
  const [msgLoad, setMsgLoad] = useState(false);
  const [prevLoad, setPrevLoad] = useState(false);
  const [threadStatus, setThreadStatus] = useState(null);

  const [modelList, setModelList] = useState([
    { id: "gpt-4o" },
    { id: "gpt-4o-mini" },
    { id: "gpt-4-turbo" },
    { id: "gpt-4" },
    { id: "gpt-3.5-turbo" },
    { id: "gpt-4o-mini-2024-07-18" },
    { id: "gpt-4o-2024-08-06" },
  ]);

  const [cannedMessages, setCannedMessages] = useState([]);
  const [showCannedMessages, setShowCannedMessages] = useState(false);
  const [selectedCannedMessageIndex, setSelectedCannedMessageIndex] =
    useState(-1);
  const [filteredCannedMessages, setFilteredCannedMessages] = useState([]);
  const fetchCannedMessages = async () => {
    if (!selectedAccount?.account_id) {
      return;
    }

    try {
      const response = await axios.get(
        `/canned-messages/${selectedAccount.account_id}`,
        {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        }
      );
      setCannedMessages(response.data);
    } catch (error) {
      console.error("Error fetching canned messages:", error);
    }
  };

  //form related functions

  //chatbot related functions
  // useEffect(() => {
  //     fetchChatbots()
  // }, [])

  //Global state changes: account change
  // Fetch chatbots when selected account changes
  useEffect(() => {
    if (selectedAccount && selectedAccount.account_id !== prevAccountId) {
      setPrevAccountId(selectedAccount.account_id);
      searchParams.set("account", selectedAccount.account_id);
      searchParams.delete("asst_id");
      navigate(`${location.pathname}?${searchParams.toString()}`, {
        replace: true,
      });
      resetState();
      // alert("account triggered")
      fetchChatbots();
      fetchCannedMessages();
    }
  }, [selectedAccount]);

  // Function to reset all states
  const resetState = () => {
    setActionButtons([]);
    setShowActionButton(false);
    setChatbotList([]);
    setSelectedChatbot({});
    setFunctions([
      {
        name: "",
        description: "",
        url: "",
        variables: [{ variableName: "", variableDescription: "" }],
      },
    ]);
    setFirstMessage("");
    setSuggestions([{ suggestion: "" }]);
    setChatbotName("");
    setChatbotDesc("");
    setChatbotModel("");
    setStartPrev(false);
    setThread(null);
    setMessageList([]);
    setSendMessage("");
  };

  const fetchChatbots = async () => {
    setLoading(true);
    try {
      // /ai-services/openai/assistants /bot/
      const response = await axios.get(
        `/bot/${session.selectedAccount.account_id}`,
        {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        }
      );
      if (response.status === 200) {
        if (response.data.length > 0) setIsEmpty(false);
        if (response.data.length === 0) setIsEmpty(true);
        setChatbotList(response.data.reverse());
        console.log("chatbots res ", response.data);
        const asstId = searchParams.get("asst_id");
        if (asstId) {
          setSelectedChatbot(
            response.data.find((chatbot) => chatbot.asst_id === asstId)
          );
        } else {
          setSelectedChatbot(response.data[0]);
        }
      }
    } catch (error) {
      console.error("Error fetching chatbots:", error);
    } finally {
      setLoading(false);
    }
  };
  const handleSelectChatbot = (chatbot) => {
    setSelectedChatbot(chatbot);
    //fetchActions(chatbot.asst_id);
    //console.log("chatbot ", chatbot);
    searchParams.set("asst_id", chatbot.asst_id);
    searchParams.delete("thread_id");
    setMessageList([]);
    setStartPrev(false);
    navigate(`${location.pathname}?${searchParams.toString()}`);
    //navigate(`/chatbot?asst_id=${chatbot.asst_id}`);
  };
  const handleDeleteChatbot = async (asst_id,provider) => {
    // Confirm deletion
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this chatbot? This action cannot be undone."
    );

    if (!confirmDelete) {
      return; // Exit if user cancels
    }
    try {
      console.log("Provider of Assistant to delete",provider);
      
      const response = await axios.delete(`/ai-services/${provider}/assistants/${asst_id}`, {
        headers: {
          Authorization: `Bearer ${session.user.access_token}`,
        },
      });
      if (response.status === 200) {
        //if (response.data.length > 0) setIsEmpty(false)
        if (chatbotList.length === 1) {
          setIsEmpty(true);
          resetState();
        }
        setChatbotList((prev) => [
          ...prev.filter((e) => e.asst_id !== asst_id),
        ]);
        toast({
          title: "Success",
          description: "Chatbot deleted successfully",
        });
      }
    } catch (error) {
      console.error("Error fetching chatbots:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete chatbot. Please try again.",
      });
    }
  };

  const handleExportChatBot = async (asst_id) => {
    // url: /bot-data/export/:asst_id
    try {
      const response = await axios.get(`/bot-data/export/${asst_id}`, {
        headers: {
          Authorization: `Bearer ${session.user.access_token}`,
        },
      });

      if (response.status === 200) {
        const blob = new Blob([JSON.stringify(response.data)], {
          type: "application/json",
        });

        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = `chatbot-${asst_id}.json`;
        a.click();
      }
    } catch (error) {
      console.error("Error exporting chatbot data:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to export chatbot data. Please try again.",
      });
    }
  };
  useEffect(() => {
    if (chatbotList.length > 0 && !searchParams.get("asst_id")) {
      setSelectedChatbot(chatbotList[0]);
    }
  }, [chatbotList]);
  useEffect(() => {
    // Only update if selectedChatbot has been set (i.e., it isn't an empty object)
    if (selectedChatbot && Object.keys(selectedChatbot).length > 0) {
      console.log("Selected Chatbot Changed ", selectedChatbot);
      setChatbotName(selectedChatbot.name || "");
      setChatbotDesc(selectedChatbot.description || "");
      setChatbotModel(selectedChatbot.botModel || "");
      setFunctions(selectedChatbot.functions || []);
      setFirstMessage(selectedChatbot.firstMessage || "");
      setSuggestions(selectedChatbot.suggestions || []);
      fetchActions(selectedChatbot.asst_id);
      setParameters(selectedChatbot.params || []);
      setIsFormEnabled(selectedChatbot.isFormEnabled || false);
      handleChatReset();
      //console.log("selected chatbot ", selectedChatbot);
      searchParams.set("asst_id", selectedChatbot.asst_id);
      searchParams.delete("thread_id");
      navigate(`${location.pathname}?${searchParams.toString()}`);

      //navigate(`/chatbot?asst_id=${selectedChatbot.asst_id}`)
    }
  }, [selectedChatbot]);

  //chat preview related functions
  // Adjust handleStartPrev to set `startPrev` only after thread is created and URL updated
  const handleStartPrev = async () => {
    setPrevLoad(true);
    const currentDateTime = new Date().toLocaleString(navigator.language, {
      year: "numeric",
      month: "short", // "Jan", "Feb", etc.
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true, // Ensures AM/PM format
    });

    console.log(currentDateTime); // Example: "Jan 2, 2025, 3:00 PM"
    const parser = new UAParser();
    const result = parser.getResult();
    console.log("User Agent: ", result);
    const currentDateTimeUTC = new Date().toISOString();
    const clientDetails = {
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      userAgent: navigator.userAgent,
      screenResolution: `${window.screen.width}x${window.screen.height}`,
      currentDateTime: currentDateTimeUTC,
      browser: result.browser.name,
      os: result.os.name,
      device: result.device.type || "Desktop",
    };
    console.log("Client Details: ", clientDetails);

    try {
      const response = await axios.post(
        `/ai-services/${selectedChatbot.provider}/threads`,
        {
          asst_id: selectedChatbot.asst_id,
          metadata: {
            account: session.selectedAccount.account_id,
            agent: { id: "NA" },
            status: "created",
            params: reqParams,
            isPreview: true,
            client_details: clientDetails,
          }
        },
        {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
          params: {
            account: session.selectedAccount.account_id
          }
        }
      );

      if (response.data?.firstMessage) {
                console.log("first message ", response.data.firstMessage);
                setMessageList([
                  {
                    content: response.data.firstMessage,
                    role: "assistant",
                    created_at: new Date().toISOString(),
                  },
                ]);
              } else {
                console.log("No first message")
                setMessageList(response.data.messages);
              }

      // setMessageList(response.data.messages);
      const newThreadId = response.data.thread_id;
      setThread(newThreadId);
      setStartPrev(true); // Set `startPrev` only after thread creation
      searchParams.set("thread_id", newThreadId);
      navigate(`${location.pathname}?${searchParams.toString()}`);
    } catch (error) {
      console.error("Error creating thread:", error);
    } finally {
      setPrevLoad(false);
    }
  };

  const handleSendMessageChange = (e) => {
    const value = e.target.value;
    setSendMessage(value);
    //console.log("message ", value);
    //console.log("message start with # ", value.startsWith('#'));

    // Show canned messages when '#' is typed
    if (value === "#" || value.startsWith("#")) {
      //console.log("canned message",cannedMessages);

      const triggerText = value.slice(1).toLowerCase();
      const filteredMessages = cannedMessages.filter((msg) =>
        msg.triggerText.toLowerCase().startsWith(triggerText)
      );
      //console.log("Filtered Messages ",filteredMessages);

      setShowCannedMessages(filteredMessages.length > 0);
      setFilteredCannedMessages(filteredMessages);
      setSelectedCannedMessageIndex(-1);
    } else {
      setShowCannedMessages(false);
      setFilteredCannedMessages([]);
      setSelectedCannedMessageIndex(-1);
    }
  };
  //keyboard navigation handler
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
      }
    }
  };
  // Function to insert a selected canned message
  const insertCannedMessage = (message) => {
    setSendMessage(message);
    setShowCannedMessages(false);
  };

  // Detects `thread_id` from URL on initial load or when it changes
  useEffect(() => {
    const thread_id = searchParams.get("thread_id");
    if (thread_id && !messageList.length) {
      setThread(thread_id);
      fetchThread(thread_id);
      setStartPrev(true);
    }
  }, [location.search]);

  useEffect(() => {
    scrollToBottom();
  }, []);

  // Refactored fetchThread function to ensure `startPrev` is set after fetching
  const fetchThread = async (thread_id) => {
    try {
      const response = await axios.get(`/thread/${thread_id}`, {
        headers: {
          Authorization: `Bearer ${session.user.access_token}`,
        },
      });
      setMessageList(response.data.messages);
      setStartPrev(true); // Confirm `startPrev` after messages are loaded
    } catch (error) {
      console.error("Error fetching thread:", error);
    }
  };

  const handleSendMessage = async (msg) => {
    if (!isLimitReached) {
      // Send message logic

      let trimmedMessage;
      if (msg) {
        trimmedMessage = msg.trim();
      } else {
        trimmedMessage = sendMessage.trim();
      }

      if (!trimmedMessage) {
        // Optionally, you can show a toast or console log
        toast({
          variant: "destructive",
          title: "Not Allowed",
          description: "Cannot send empty message",
        });
        //console.log("Cannot send empty message");
        return;
      }
      console.log("Message sent 2:", trimmedMessage);

      //add response to message list
      //call send message
      setMessageList((prev) => [
        ...prev,
        {
          content: trimmedMessage,
          role: "user",
          created_at: new Date().toISOString(),
        },
      ]);
      const newMsg = trimmedMessage;
      setSendMessage("");
      setMsgLoad(true);   
      try {
        // :provider/threads/:threadId/messages
        const provider22='openai'
        const response = await axios.post(
          `ai-services/${provider22}/threads/${thread}/messages`,
          {
            content: newMsg, 
            role: 'user' 
          },
          {
            headers: {
              Authorization: `Bearer ${session.user.access_token}`,
            },
          }
        );
        console.log("sahil saw 2",response.data);
        
        if (response.data.assistantResponse) {
          console.log("response generated => ", response.data);
          setMessageList((prev) => [
            ...prev,
            {
              content: response.data.assistantResponse.content,
              role: "assistant",
              created_at: new Date().toISOString(),
              input_tokens: response.data?.usage?.input_tokens ?? 0,
              output_tokens: response.data?.usage?.output_tokens ?? 0,
              total_tokens: response.data?.usage?.total_tokens ?? 0,
            },
          ]);
          //setMsgLoad(false);
          console.log("Message sent 1:",response.data.response)
          // addTokens(response.data.response);
        }
        if (response.data.status === "agent_takeover") {
          console.log(`Status ${response.data.status}`);
        }
        //console.log("send message ",sendMessage);
        console.log("response generated ", response);
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: `${error.message}`,
        });
      }
      setMsgLoad(false);
    }
  };
  const handleKeyDownSubmit = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault(); // Prevent new line
      if (!msgLoad) handleSendMessage(); // Trigger send message
    }
  };

  //chat preview scroll to end functiona
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom(); // Scrolls to bottom when new message is added
  }, [messageList]);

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
    //console.log("Message List Changed ", messageList);

    const hasEmbed = messageList.some((msg) => msg.role === "embed-calendly");
    //console.log("Has Embed ", hasEmbed);

    if (hasEmbed) {
      //console.log("Embed found");

      const script = document.createElement("script");
      script.src = "https://assets.calendly.com/assets/external/widget.js";
      script.async = true;
      document.body.appendChild(script);
      script.onload = () => {
        console.log("Calendly widget loaded");
      };
    }
  }, [messageList]);

  useEffect(() => {
    // Check if script already exists
    if (
      !document.querySelector(
        'script[src="https://assets.calendly.com/assets/external/widget.js"]'
      )
    ) {
      const script = document.createElement("script");
      script.src = "https://assets.calendly.com/assets/external/widget.js";
      script.async = true;
      document.head.appendChild(script);
    }

    // Cleanup function
    return () => {
      const script = document.querySelector(
        'script[src="https://assets.calendly.com/assets/external/widget.js"]'
      );
      if (script) {
        script.remove();
      }
    };
  }, []); // Empty dependency array means this runs once on mount

  // Initialize WebSocket connection and join room
  useEffect(() => {
    const handleToolSubmit = (msg) => {
      console.log("Tool Submitted ", msg);
      if (msg.tool_name === "calendly_book") {
        const calendly = `
                    <div class="calendly-inline-widget" data-url="${msg.data.book_link}" style="position: relative; min-width: 20px; height: 700px;"></div>
                `;

        // Update message list
        setMessageList((prev) => [
          ...prev,
          { role: "embed-calendly", content: calendly },
        ]);

        // Load Calendly script if not already loaded
        if (!document.getElementById("calendly-script")) {
          const script = document.createElement("script");
          script.src = "https://assets.calendly.com/assets/external/widget.js";
          script.id = "calendly-script"; // Give it an ID to check if it's already loaded
          script.async = true;
          document.body.appendChild(script);
          script.onload = () => {
            console.log("Calendly widget loaded");
            // Render the Calendly widget after the script is loaded
            if (calendlyRef.current) {
              calendlyRef.current.innerHTML = calendly;
              // Reinitialize the Calendly widget
              window.Calendly.initInlineWidget({
                url: msg.data.book_link,
                parentElement: calendlyRef.current,
                prefill: {},
                utm: {},
              });
            }
          };
        } else {
          // If script is already loaded, directly render the widget
          if (calendlyRef.current) {
            calendlyRef.current.innerHTML = calendly;
            // Reinitialize the Calendly widget
            window.Calendly.initInlineWidget({
              url: msg.data.book_link,
              parentElement: calendlyRef.current,
              prefill: {},
              utm: {},
            });
          }
        }
      }
    };
    socket.current = io(import.meta.env.VITE_BASE_URL_BACKEND_SERVER, {
      transports: ["websocket"], // Specify the transport method
      withCredentials: true, // Necessary if your server uses credentials
    }); // Replace with your WebSocket server URL

    // Join room when selectedThread changes
    if (thread) {
      socket.current.emit("join", `thread-${thread}`);
    }
    if (session.selectedAccount?.account_id) {
      console.log(
        `Joining account room: account-${session.selectedAccount.account_id}`
      );
      socket.current.emit(
        "join",
        `account-${session.selectedAccount.account_id}`
      );
    }

    // Listen for incoming messages
    socket.current.on("agent_msg", (message) => {
      console.log("Recieved Agent Message ", message);
      setMessageList((prev) => [...prev, message.message]);
    });
    socket.current.on("predefined_msg", (message) => {
      console.log("Recieved Agent Message ", message);
      setMessageList((prev) => [...prev, message.message]);
    });
    socket.current.on("system_msg", (message) => {
      console.log("Recieved system MEssage ", message);
      setMessageList((prev) => [...prev, message.message]);
    });
    socket.current.on("tool_submit", handleToolSubmit);
    socket.current.on("action", (message) => {
      console.log("Recieved Action MEssage ", message, message.msg.label);
      //show action button on top of message input field
      if (message.action_type === "insert-message") {
        setShowActionButton(true);
        if (msgLoadRef.current) {
          console.log("Inserting Buffer message:", message.msg.msg);
          setActionButtonsBuffer((prev) => [
            ...prev,
            {
              label: message.msg.label,
              message: message.msg.msg,
              type: "insert-message",
            },
          ]);
        } else {
          console.log("Inserting message:", message.msg.msg);
          setActionButtons((prev) => [
            ...prev,
            {
              label: message.msg.label,
              message: message.msg.msg,
              type: "insert-message",
            },
          ]);
        }
      } else if (message.action_type === "send-message") {
        setShowActionButton(true);
        if (msgLoadRef.current) {
          console.log("Inserting Buffer message:", message.msg.msg);
          setActionButtonsBuffer((prev) => [
            ...prev,
            {
              label: message.msg.label,
              message: message.msg.msg,
              type: "send-message",
            },
          ]);
        } else {
          console.log("Inserting message:", message.msg.msg);
          setActionButtons((prev) => [
            ...prev,
            {
              label: message.msg.label,
              message: message.msg.msg,
              type: "send-message",
            },
          ]);
        }
      }

      // handleAction(message);
    });
    // Listen for chatbot updates
    socket.current.on("chatbot_updated", ({ account_id, updatedChatbot }) => {
      console.log("Socket Chatbot Update => ", updatedChatbot);
      if (session.selectedAccount.account_id === account_id) {
        // console.log("Socket Chatbot Update => ",updatedChatbot)
        setChatbotList((prevChatbots) => {
          return prevChatbots.map((chatbot) =>
            chatbot.asst_id === updatedChatbot.asst_id
              ? updatedChatbot
              : chatbot
          );
        });

        if (selectedChatbot?.asst_id === updatedChatbot.asst_id) {
          setSelectedChatbot(updatedChatbot);
        }
      }
    });
    // Clean up on unmount
    return () => {
      socket.current.disconnect(); // Disconnect on unmount
    };
  }, [thread, selectedAccount, session]);

  // Function to generate and copy embed code
  const handleGenerateEmbedCode = () => {
    if (!selectedChatbot) return;
    
    // Get the current domain dynamically
    const currentDomain = window.location.origin;
    
    const jsScript = `
        <script>
            (function (d, t) {
    var g = document.createElement(t),
      s = d.getElementsByTagName(t)[0];
    g.src =
      "https://cdn.jsdelivr.net/gh/Dacoid-dd/client-sdk-html-script-tag@latest/dist/assets/index.js";
    g.defer = true;
    g.async = true;
    s.parentNode.insertBefore(g, s);
    
    g.onload = function () {
      window.dacoidSDK.init({
        account_id:'${selectedAccount?.account_id}',
        asst_id:'${selectedChatbot?.asst_id}',
        envUrl: '${currentDomain}',
      });
    };
  })(document, "script");
        </script>`;

    navigator.clipboard
      .writeText(jsScript)
      .then(() => {
         toast({
              title: "Copied!", // Changed title to reflect success
              description: "Embed code copied to clipboard!",
            });
      })
      .catch((error) => {
         toast({
              variant: "destructive",
              title: "Copy Failed", // Changed title to reflect failure
              description: `Failed to copy embed code: ${error.message}`, // Appending error message
            });
      });
  };

  const handleChatReset = () => {
    // Remove the 'thread_id' parameter from the URL
    const searchParams = new URLSearchParams(location.search);
    searchParams.delete("thread_id");

    // Update the URL without reloading the page
    navigate({
      pathname: location.pathname,
      search: searchParams.toString(),
    });

    // Reset chat preview related states
    setStartPrev(false);
    setThread(null);
    setMessageList([]);
    setSendMessage("");
    setPrevLoad(false);
    setMsgLoad(false);

    // Reset action button states
    setShowActionButton(false);
    setActionButtons([]);
    setActionButtonsBuffer([]);
  };

  const handleJsonImport = async () => {
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "application/json";
    fileInput.onchange = async (event) => {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = async (e) => {
          try {
            const jsonObject = JSON.parse(e.target.result);
            const response = await axios.post(`/bot-data/import/${session.selectedAccount.account_id}`, jsonObject, {
              headers: {
                Authorization: `Bearer ${session.user.access_token}`,
                "Content-Type": "application/json",
              },
            });
            if (response.status === 201) {
              // created
              toast({
                title: "Success",
                description: "Chatbot imported successfully",
              });
              fetchChatbots();
            }
          } catch (error) {
            console.error("Error importing chatbot:", error);
            toast({
              variant: "destructive",
              title: "Error",
              description: "Failed to import chatbot. Please try again.",
            });
          }
        };
        reader.readAsText(file);
      }
    };
    fileInput.click();
  };

  //action functions and useeffect
  const msgLoadRef = useRef(false);

  useEffect(() => {
    msgLoadRef.current = msgLoad;
  }, [msgLoad]); // Keep the ref updated with the latest state

  useEffect(() => {
    if (!msgLoad && actionButtonsBuffer.length > 0) {
      console.log("Action Buttons Buffer ", actionButtonsBuffer);
      setActionButtons((prev) => [...prev, ...actionButtonsBuffer]);
      setActionButtonsBuffer([]);
    }
  }, [msgLoad]);

  //styles
  const selectedBotStyle = "border-l-4 border-l-[#3B82F6] bg-[#F6F8FA]";
  // const unselectedBotStyle = "border-l-4 border-l-[#3B82F6] bg-[#F6F8FA]"

  //customize states
  // Function to lighten a color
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
  const [botLogo, setBotLogo] = useState("./icons/default-bot-logo.png");
  const [themeColor, setThemeColor] = useState("#6F9DFF");
  const [companyName, setCompanyName] = useState("");
  const [position, setPosition] = useState("bottom-right");
  const [botIconEnabled, setBotIconEnabled] = useState(false);
  const [aiAgentLogo, setAiAgentLogo] = useState(
    "https://sheccinhxsagprhgbzwh.supabase.co/storage/v1/object/public/bot_pictures/assitant.jpg"
  );
  const [previewTitle, setPreviewTitle] = useState("");
  const [previewDescription, setPreviewDescription] = useState("");

  // Add socket listener for AI agent logo updates
  useEffect(() => {
    if (socket.current) {
      socket.current.on("ai_agent_logo_updated", ({ asst_id, newLogo }) => {
        if (selectedChatbot?.asst_id === asst_id) {
          setAiAgentLogo(newLogo);
        }
      });
    }
  }, [socket.current, selectedChatbot?.asst_id]);

  const fetchBotSettings = useCallback(
    async (asst_id) => {
      try {
        console.log(
          "Fetching settings for:",
          session.selectedAccount.account_id,
          asst_id
        );
        const response = await axios.get(
          `/settings/${session.selectedAccount.account_id}/${asst_id}`,
          {
            headers: {
              Authorization: `Bearer ${session.user.access_token}`,
            },
          }
        );

        if (response.status === 200) {
          const settings = response.data.botSetting;
          console.log("Received Bot Settings = ", settings);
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
    },
    [session.selectedAccount?.account_id, session.user?.access_token]
  );

  useEffect(() => {
    if (selectedChatbot?.asst_id) {
      fetchBotSettings(selectedChatbot.asst_id);
    }
  }, [selectedChatbot?.asst_id, fetchBotSettings]);

  const formatMessageTime = (timestamp) => {
    if (!timestamp) return "";

    try {
      return new Date(timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (error) {
      console.error("Error formatting timestamp:", error);
      return "";
    }
  };

  const [createLoad, setCreateLoad] = useState(false);
  const handleDuplicate = async () => {
    if (!selectedChatbot) {
      setAlert({ type: "error", message: "No chatbot selected to duplicate" });
      return;
    }
    setCreateLoad(true);
    try {
      const duplicatePayload = {
        account: session.selectedAccount.account_id,
        name: `${selectedChatbot.name} (Copy)`,
        description: selectedChatbot.description,
        botModel: selectedChatbot.botModel,
        provider: selectedAccount.provider,
        functions: selectedChatbot.functions?.map((func) => ({
          name: func.name,
          function_type: func.function_type,
          description: func.description,
          fields: func.fields,
          variables: func.variables?.map((variable) => ({
            variableName: variable.variableName,
            variableDescription: variable.variableDescription,
          })),
        })),
        firstMessage: selectedChatbot.firstMessage || "",
        suggestions: selectedChatbot.suggestions?.map((suggestion) => ({
          suggestion: suggestion.suggestion,
        })),
        tools: [], // Keeping empty array as shown in the structure
      };
      const response = await axios.post(`/ai-services/${selectedChatbot.provider}/assistants`, duplicatePayload, {
        headers: {
          Authorization: `Bearer ${session.user.access_token}`,
        },
      });
      if (response.status === 201) {
        setAlert({
          type: "success",
          message: "Chatbot duplicated successfully!",
        });
        await fetchChatbots();
      } else {
        setAlert({ type: "error", message: "Failed to duplicate chatbot" });
      }
    } catch (error) {
      console.error("Error duplicating chatbot:", error);
      setAlert({
        type: "error",
        message: error.response?.data?.message || "Failed to duplicate chatbot",
      });
    } finally {
      setCreateLoad(false);
      fetchChatbots();
    }
  };

  const handleSettingsChange = (settings) => {
    setThemeColor(settings.themeColor);
    setPosition(settings.position);
    setCompanyName(settings.companyName);
    setAiAgentLogo(settings.aiAgentLogo);
    setBotIconEnabled(settings.botIconEnabled);
    setPreviewTitle(settings.previewTitle);
    setPreviewDescription(settings.previewDescription);
  };

  const [webhook, setWebhook] = useState(null);
  const [webhookData, setWebhookData] = useState(null);
  const [refreshingWebhook, setRefreshingWebhook] = useState(false);

  // Add function to fetch webhook
  const fetchWebhook = async () => {
    if (!session.selectedAccount?.account_id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No account selected",
      });
      return;
    }

    try {
      const response = await axios.get('/webhook/list', {
        params: {
          account: session.selectedAccount.account_id
        }
      });
      
      if (response.data.length > 0) {
        setWebhook(response.data[0]);
      }
    } catch (error) {
      console.log("error object in webhook", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.response?.data?.message || "Failed to fetch webhook",
      });
    }
  };

  // Add useEffect to fetch webhook when account is selected
  useEffect(() => {
    if (session.selectedAccount?.account_id) {
      fetchWebhook();
    }
  }, [session.selectedAccount]);

  // Update the fetchWebhookData function to use webhook.webhookId
  const fetchWebhookData = async () => {
    if (!webhook?.webhookId) return;

    try {
      setRefreshingWebhook(true);
      const response = await axios.get(`/webhook/data/${webhook.webhookId}`, {
        params: {
          account: session.selectedAccount.account_id
        }
      });
      setWebhookData(response.data);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.response?.data?.message || "Failed to fetch webhook data",
      });
    } finally {
      setRefreshingWebhook(false);
    }
  };

  const [showPayloadData, setShowPayloadData] = useState(false);

  return (
    <div className="flex flex-col h-full">
      {/* Main content area */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Grid container */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 min-h-0">
          {/* Sidebar */}
          <div
            className={`col-span-1 border-r border-[#E6EBF0] flex flex-col min-h-0 ${
              showCustomize ? "hidden" : ""
            }`}
          >
            {/* Header */}
            <div className="flex-none botlist-header h-[57px] flex flex-row justify-between p-4 items-center border-b">
              <span className="text-[#101828] font-bold text-[16px]">Chatbot</span>
              <div className="flex col">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus /> New bot
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <div>
                        <DialogTitle>Create Chatbot</DialogTitle>
                        <DialogDescription>
                          Create a new chatbot by filling out the form below.
                        </DialogDescription>
                      </div>
                      <DialogClose asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <X className="h-4 w-4" />
                        </Button>
                      </DialogClose>
                    </DialogHeader>
                    <CreateChatbotForm
                      fetchChatbots={fetchChatbots}
                      chatbot={selectedChatbot}
                      setIsFormEnabled={setIsFormEnabled}
                      isFormEnabled={isFormEnabled}
                      handleSelectChatbot={handleSelectChatbot}
                      onSuccess={() => {
                        fetchChatbots();
                        DialogClose();
                      }}
                    />
                  </DialogContent>
                </Dialog>
                {/* Three dots */}
                <Menubar className="border-none shadow-none m-0 p-0 bg-transparent">
                  <MenubarMenu>
                    <MenubarTrigger>
                      <EllipsisVertical className="text-[#6670858A]" />
                    </MenubarTrigger>
                    <MenubarContent>
                      <MenubarItem onClick={handleJsonImport}>Import</MenubarItem>
                    </MenubarContent>
                  </MenubarMenu>
                </Menubar>
              </div>
            </div>

            {/* Search */}
            <div className="flex-none px-4 py-2">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-3 shadow-sm border border-blue-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="bg-white p-2 rounded-full shadow-sm">
                      <CreditCard className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Available Credits</p>
                      <p className="text-xs text-gray-500">For AI conversations</p>
                    </div>
                  </div>
                  <div className="bg-white px-3 py-1.5 rounded-full shadow-sm">
                    <span className="text-lg font-semibold text-blue-600">{creditCount}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-none bot-search px-4 py-2">
              <form className="ml-auto flex-1 sm:flex-initial bg-[#F1F4F5]">
                <div className="relative">
                  <Input
                    type="search"
                    placeholder="Search Chatbot.."
                    className="pl-4 w-full"
                  />
                  <Search className="absolute right-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                </div>
              </form>
            </div>

            {/* Chatbots List */}
            <div className="flex-1 overflow-y-auto">
              <div className={`chatbots-list ${
                loading
                  ? "flex justify-center items-center"
                  : "flex flex-col gap-2 w-full overflow-y-auto pb-16"
              }`}>
                {loading ? (
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500"></div>
                ) : chatbotList.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full gap-3">
                    <img src="./icons/chatbot_empty_list.svg" />
                    <span className="text-[#4C4D4F] text-[16px] font-semibold">
                      No chatbots yet
                    </span>
                    <span className="text-[#667085] text-[13px] font-normal">
                      Create a new chatbot to begin
                    </span>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button>
                          <Plus /> New bot
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                          <div>
                            <DialogTitle>Create Chatbot</DialogTitle>
                            <DialogDescription>
                              Create a new chatbot by filling out the form below.
                            </DialogDescription>
                          </div>
                          <DialogClose asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <X className="h-4 w-4" />
                            </Button>
                          </DialogClose>
                        </DialogHeader>
                        <CreateChatbotForm
                          fetchChatbots={fetchChatbots}
                          chatbot={selectedChatbot}
                          setIsFormEnabled={setIsFormEnabled}
                          isFormEnabled={isFormEnabled}
                          handleSelectChatbot={handleSelectChatbot}
                          onSuccess={() => {
                            fetchChatbots();
                            DialogClose();
                          }}
                        />
                      </DialogContent>
                    </Dialog>
                  </div>
                ) : (
                  chatbotList.map((chatbot) => (
                    <div
                      key={chatbot.asst_id}
                      className={`border-b flex flex-col gap-2 p-4 cursor-pointer hover:bg-[#F6F8FA] relative ${
                        selectedChatbot?.asst_id === chatbot.asst_id &&
                        selectedBotStyle
                      }`}
                      onClick={() => setSelectedChatbot(chatbot)}
                    >
                      <p className="bot-name text-[13px]">{chatbot.name}</p>
                      <p className="bot-description w-full truncate text-[12px] text-[#667085]">
                        {chatbot.description ? chatbot.description : "No description"}
                      </p>
                      <Menubar className="border-none shadow-none m-0 p-0 bg-transparent absolute right-1 ">
                        <MenubarMenu>
                          <MenubarTrigger>
                            <EllipsisVertical className="text-[#6670858A]" />
                          </MenubarTrigger>
                          <MenubarContent>
                            <MenubarItem
                              onClick={() => handleDeleteChatbot(chatbot.asst_id,chatbot.provider)}
                            >
                              Delete
                            </MenubarItem>
                            <MenubarItem
                              onClick={handleDuplicate}
                              disabled={createLoad || !selectedChatbot}
                            >
                              {createLoad ? "Duplicating..." : "Duplicate"}
                            </MenubarItem>
                            <MenubarItem
                              onClick={() => handleExportChatBot(chatbot.asst_id)}
                            >
                              Export
                            </MenubarItem>
                          </MenubarContent>
                        </MenubarMenu>
                      </Menubar>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Chat Section */}
          <div
            className={`${
              showCustomize ? "col-span-3" : "col-span-2"
            } flex flex-col min-h-0`}
          >
            {/* Header */}
            <div className="flex-none chat-header h-[57px] flex flex-row justify-between p-4 items-center border-b bg-[#f8fcff]">
              <div className="flex items-center gap-4">
                <div className="flex ">
                  <Button
                    onClick={() => {
                      setActiveTab("edit");
                      setShowCustomize(false);
                    }}
                    className={`bg-transparent border-none shadow-none ${
                      activeTab === "edit" ? "text-[#3B82F6]" : "text-[#667085]"
                    } hover:text-[#3B82F6] hover:bg-[#F6F8FA]`}
                  >
                    <PenLine className="mr-2 h-4 w-4" /> Edit
                  </Button>
                  <Button
                    onClick={() => {
                      setActiveTab("customize");
                      setShowCustomize(false);
                    }}
                    className={`bg-transparent border-none shadow-none ${
                      activeTab === "customize"
                        ? "text-[#3B82F6]"
                        : "text-[#667085]"
                    } hover:text-[#3B82F6] hover:bg-[#F6F8FA]`}
                  >
                    <PencilRulerIcon className="mr-2 h-4 w-4" /> Customise
                  </Button>
                  <Button
                    onClick={() => {
                      setActiveTab("knowledge-base");
                      setShowCustomize(false);
                    }}
                    className={`bg-transparent border-none shadow-none ${
                      activeTab === "knowledge-base"
                        ? "text-[#3B82F6]"
                        : "text-[#667085]"
                    } hover:text-[#3B82F6] hover:bg-[#F6F8FA]`}
                  >
                    <BookOpenText className="mr-2 h-4 w-4" /> Knowledge Base
                  </Button>
                  <Button
                    onClick={() => {
                      setActiveTab("forms-parameters");
                      setShowCustomize(false);
                    }}
                    className={`bg-transparent border-none shadow-none ${
                      activeTab === "forms-parameters"
                        ? "text-[#3B82F6]"
                        : "text-[#667085]"
                    } hover:text-[#3B82F6] hover:bg-[#F6F8FA]`}
                  >
                    <FormInput className="mr-2 h-4 w-4" /> Forms & Parameters
                  </Button>
                </div>
              </div>
              <div className="button-group flex gap-2">
                <Drawer direction="right">
                  <DrawerTrigger asChild>
                    <Button
                      disabled={selectedChatbot?.asst_id ? false : true}
                      className="bg-transparent border-none shadow-none text-[#667085] hover:text-[#3B82F6] hover:bg-[#F6F8FA]"
                      onClick={() => setDrawerActiveTab('preview')}
                    >
                      <Eye /> Test
                    </Button>
                  </DrawerTrigger>
                  <DrawerContent>
                    <div className="create-bot-header flex flex-row justify-between px-5 py-3 items-center border-b-2">
                      <div className="flex items-center gap-4">
                        <Button
                          variant={drawerActiveTab === 'preview' ? 'default' : 'ghost'}
                          size="sm"
                          onClick={() => setDrawerActiveTab('preview')}
                          className="flex items-center gap-2"
                        >
                          <Eye className="h-4 w-4" />
                          Preview
                        </Button>
                        <Button
                          variant={drawerActiveTab === 'payload' ? 'default' : 'ghost'}
                          size="sm"
                          onClick={() => setDrawerActiveTab('payload')}
                          className="flex items-center gap-2"
                        >
                          <FileJson className="h-4 w-4" />
                          Payload Data
                        </Button>
                      </div>
                      <DrawerClose>
                        <Button className="rounded-full px-2 py-1 bg-[#FAFBFC] hover:bg-[#F0F0F0] border-[#F0F0F0] border">
                          <XIcon className="text-[#101828] w-[8.74px] h-[8.74px]" />
                        </Button>
                      </DrawerClose>
                    </div>
                    <div className="chat-preview h-[calc(100vh)] overflow-y-scroll bg-[#f8fafc] flex flex-col justify-center items-center gap-6 py-3">
                      {drawerActiveTab === 'payload' && (
                        <div className="w-full max-w-3xl px-4">
                          <div className="border rounded-lg p-4 bg-white">
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-2">
                                <FileJson className="h-5 w-5 text-orange-500" />
                                <h3 className="text-lg font-semibold">Webhook Payload</h3>
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={fetchWebhookData}
                                disabled={refreshingWebhook || !webhook?.webhookId}
                                className="flex items-center gap-2"
                              >
                                <RefreshCw className={`h-4 w-4 ${refreshingWebhook ? 'animate-spin' : ''}`} />
                                Refresh
                              </Button>
                            </div>
                            
                            {webhookData ? (
                              <div className="max-h-[400px] overflow-y-auto">
                                <pre className="bg-gray-50 p-4 rounded-md text-sm">
                                  {JSON.stringify(webhookData.payload, null, 2)}
                                </pre>
                                <div className="text-sm text-gray-500 mt-2">
                                  Last updated: {new Date(webhookData.timestamp).toLocaleString()}
                                </div>
                              </div>
                            ) : (
                              <div className="text-center text-gray-500 py-4">
                                <p className="mb-2">No webhook data received yet</p>
                                <p className="text-sm">Send a request to your webhook URL to see data here</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      {drawerActiveTab === 'preview' && (
                        <>
                          <div className="chat-sec flex flex-row justify-between gap-6 relative">
                            {/* Existing preview content */}
                            <div className="chat border border-gray-200 shadow-lg rounded-2xl w-[390px] h-[600px] flex flex-col justify-between items-center overflow-hidden">
                              {/* Header */}
                              <div 
                                style={{ backgroundColor: themeColor }}
                                className="w-full px-4 py-3 flex items-center justify-between"
                              >
                                <div className="flex items-center gap-3">
                                  <img
                                    src={aiAgentLogo}
                                    alt="Bot Avatar"
                                    className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
                                  />
                                  <div>
                                    <h4 className="font-semibold text-white text-sm">{companyName}</h4>
                                    <p className="text-white/80 text-xs">Online</p>
                                  </div>
                                </div>
                                <Menubar className="rounded-full p-0 text-white hover:text-white/90 bg-transparent border-none">
                                  <MenubarMenu>
                                    <MenubarTrigger className="rounded-2xl p-2 hover:bg-white/10">
                                      <EllipsisVertical className="w-4 h-4" />
                                    </MenubarTrigger>
                                    <MenubarContent className="absolute right-0 top-full mt-2 bg-white rounded-md shadow-lg border">
                                      <MenubarItem
                                        onClick={(e) => {
                                          e.preventDefault();
                                          handleGenerateEmbedCode();
                                        }}
                                        className="cursor-pointer"
                                      >
                                        Copy Embed Code
                                      </MenubarItem>
                                      <MenubarItem
                                        onClick={(e) => {
                                          e.preventDefault();
                                          handleChatReset();
                                        }}
                                        className="cursor-pointer"
                                      >
                                        Reset Chat
                                      </MenubarItem>
                                    </MenubarContent>
                                  </MenubarMenu>
                                </Menubar>
                              </div>

                              {/* Chat Messages */}
                              <div className="flex-1 w-full bg-white overflow-hidden">
                                <div className="message-list h-full w-full px-4 overflow-y-auto">
                                  {messageList?.length > 0 ? (
                                    <ChatMessageList className="text-sm px-0 m-0 h-full">
                                      {messageList?.map((msg, idx) => (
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
                                          ) : msg.role === "embed-calendly" ? (
                                            <div
                                              className="embed-container my-2"
                                              dangerouslySetInnerHTML={{
                                                __html: msg.content,
                                              }}
                                            />
                                          ) : (
                                            <ChatBubble
                                              variant={msg.role === "user" ? "sent" : "received"}
                                              className="w-72 my-2"
                                            >
                                              {msg.role !== "user" && (
                                                <ChatBubbleAvatar
                                                  src={aiAgentLogo}
                                                  fallback="bot"
                                                  className="text-xs w-6 h-6"
                                                />
                                              )}
                                              <div className="flex flex-col">
                                                <ChatBubbleMessage
                                                  variant={msg.role === "user" ? "sent" : "received"}
                                                  className="px-2 py-1"
                                                  dangerouslySetInnerHTML={{ __html: autoLinkMd(msg.content) }}
                                                  tokenCount={msg.total_tokens}
                                                  inputTokens={msg.input_tokens}
                                                  outputTokens={msg.output_tokens}
                                                />
                                                {msg.role === "user" ? (
                                                  <ChatBubbleTimestamp
                                                    timestamp={msg.created_at}
                                                    className={cn(
                                                      "text-xs text-gray-500",
                                                      msg.role === "user" ? "text-right" : "text-left"
                                                    )}
                                                  />
                                                ) : (
                                                  <div className="flex flex-row justify-start gap-2">
                                                    <ChatBubbleTimestamp
                                                      timestamp={msg.created_at}
                                                      className={cn(
                                                        "text-xs text-gray-500",
                                                        msg.role === "user" ? "text-right" : "text-left"
                                                      )}
                                                    />
                                                  </div>
                                                )}
                                              </div>
                                            </ChatBubble>
                                          )}
                                        </React.Fragment>
                                      ))}

                                      {msgLoad && (
                                        <ChatBubble variant="received" className="my-2">
                                          <ChatBubbleAvatar
                                            src={aiAgentLogo}
                                            fallback="bot"
                                            className="text-xs w-6 h-6"
                                          />
                                          <div className="flex flex-col">
                                            <ChatBubbleMessage
                                              isLoading
                                              className="px-2 py-1"
                                            />
                                          </div>
                                        </ChatBubble>
                                      )}

                                      <div ref={messagesEndRef} />
                                    </ChatMessageList>
                                  ) : (
                                    <div className="placeholder flex flex-col items-center justify-center h-full gap-6 py-8">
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
                                          {previewTitle || "Ready to connect with us?"}
                                        </h2>
                                        <p className="text-sm text-gray-600 mb-6">
                                          {previewDescription ||
                                            "Start the conversation to receive assistance or ask questions."}
                                        </p>
                                      </div>

                                      {isFormEnabled && (
                                        <div className="w-full max-w-sm">
                                          <div className="max-h-[200px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                                            {parameters.map((param, index) => (
                                              <div key={index} className="mb-3">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                  {param?.field_name}:
                                                </label>
                                                <input
                                                  type="text"
                                                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                  placeholder={`Enter ${param.field_name}`}
                                                  value={reqParams[param.name] || ""}
                                                  onChange={(e) =>
                                                    handleChange(param.name, e.target.value)
                                                  }
                                                />
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Input Area */}
                              <div className="w-full border-t bg-white p-4">
                                <form
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    if (!msgLoad) handleSendMessage();
                                  }}
                                  className={
                                    !startPrev
                                      ? "hidden"
                                      : "relative rounded-lg border bg-white focus-within:ring-1 focus-within:ring-blue-500"
                                  }
                                >
                                  <ChatInput
                                    value={sendMessage}
                                    onChange={handleSendMessageChange}
                                    onKeyDown={handleKeyDownSubmit}
                                    disabled={threadStatus === "closed" || isLimitReached}
                                    placeholder="Type your message here..."
                                    className="min-h-12 resize-none rounded-lg bg-white border-0 p-3 shadow-none focus-visible:ring-0"
                                  />
                                  <div className="flex items-center p-3 pt-0">
                                    <Button
                                      size="sm"
                                      className={
                                        !startPrev ? "hidden" : "ml-auto gap-1.5"
                                      }
                                      disabled={msgLoad || isLimitReached}
                                      style={{ backgroundColor: themeColor }}
                                    >
                                      <RiSendPlane2Line className="size-4" />
                                      Send
                                    </Button>
                                  </div>
                                </form>
                                <Button
                                  onClick={handleStartPrev}
                                  style={{ backgroundColor: themeColor }}
                                  className={
                                    startPrev
                                      ? "hidden"
                                      : "w-full mt-2 flex flex-row gap-2 justify-center items-center"
                                  }
                                  disabled={prevLoad}
                                >
                                  {prevLoad ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white"></div>
                                  ) : (
                                    <></>
                                  )}
                                  Start Chat
                                </Button>
                                  <div className="flex items-center justify-center mt-2 gap-2">
                                    <span className="text-xs text-gray-500">
                                      Powered by Dacoid
                                    </span>
                                  </div>
                                {/* Logo Bubble */}
                                <div className="absolute bottom-0 right-0 bg-white rounded-full shadow-lg p-2 border border-gray-100 translate-x-1/4 translate-y-1/4">
                                  <img src="./icons/image.png" alt="Dacoid" className="h-12 w-12 object-contain" />
                                </div>
                              </div>
                            </div>
                          </div>
                          {/* Action Buttons */}
                          <div className="button-group flex gap-4 w-full justify-center items-center mt-4">
                            <a
                              className="flex flex-row justify-center items-center gap-2 text-blue-600 border border-gray-200 bg-white rounded-lg py-2 px-4 hover:bg-gray-50 hover:text-blue-700 cursor-pointer hover:border-blue-200 transition-colors"
                              target="_blank"
                              href={`${window.location.origin}/preview/${selectedAccount?.account_id}/${selectedChatbot?.asst_id}`}
                            >
                              <Eye className="w-4 h-4" />
                              <span>Preview chatbot</span>
                            </a>
                            <Button
                              className="text-gray-700 bg-white hover:bg-gray-50 hover:text-gray-900 border border-gray-200 hover:border-gray-300 transition-colors"
                              onClick={handleGenerateEmbedCode}
                            >
                              <CodeXml className="w-4 h-4 mr-2" />
                              <span>Copy embed code</span>
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                  </DrawerContent>
                </Drawer>
                <PastVersionsDrawer
                  selectedChatbot={selectedChatbot}
                  token={session.user.access_token}
                  fetchChatbots={fetchChatbots}
                />
              </div>
            </div>
            {/* Main content area with scroll */}
            <div className="flex-1 overflow-hidden">
              {selectedChatbot?.asst_id ? (
                activeTab === "edit" ? (
                  <div className="h-full overflow-y-auto">
                    <EditChatbotForm
                      DrawerClose={DrawerClose}
                      fetchChatbots={fetchChatbots}
                      chatbot={selectedChatbot}
                      setIsFormEnabled={setIsFormEnabled}
                      isFormEnabled={isFormEnabled}
                      handleSelectChatbot={handleSelectChatbot}
                      isEditMode={true}
                    />
                  </div>
                ) : activeTab === "customize" ? (
                  <div className="h-full overflow-y-auto grid grid-cols-2 gap-4">
                    {/* Left Column - Customize Form */}
                    <div className="h-full overflow-y-auto">
                      <CustomizeForm
                        themeColor={themeColor}
                        setThemeColor={setThemeColor}
                        selectedChatbot={selectedChatbot}
                        fetchChatbots={fetchChatbots}
                        session={session}
                        aiAgentLogo={aiAgentLogo}
                        setAiAgentLogo={setAiAgentLogo}
                        onSettingsChange={handleSettingsChange}
                      />
                    </div>

                    {/* Right Column - Chat Preview */}
                    <div className="h-full overflow-y-auto bg-[#f8fafc] flex flex-col justify-between items-center gap-6 py-3 px-4">
                      <div className="chat-sec flex flex-row justify-between gap-6 relative">
                        <div className="chat border border-gray-200 shadow-lg rounded-2xl w-[390px] h-[600px] flex flex-col justify-between items-center overflow-hidden">
                          {/* Header */}
                          <div 
                            style={{ backgroundColor: themeColor }}
                            className="w-full  px-4 py-3 flex items-center justify-between"
                          >
                            <div className="flex items-center gap-3">
                              <img
                                src={aiAgentLogo}
                                alt="Bot Avatar"
                                className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
                              />
                              <div>
                                <h4 className="font-semibold text-white text-sm">{companyName}</h4>
                                <p className="text-white/80 text-xs">Online</p>
                              </div>
                            </div>
                            <Menubar className="rounded-full p-0 text-white hover:text-white/90 bg-transparent border-none">
                              <MenubarMenu>
                                <MenubarTrigger className="rounded-2xl p-2 hover:bg-white/10">
                                  <EllipsisVertical className="w-4 h-4" />
                                </MenubarTrigger>
                                <MenubarContent className="absolute right-0 top-full mt-2 bg-white rounded-md shadow-lg border">
                                  <MenubarItem
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleGenerateEmbedCode();
                                    }}
                                    className="cursor-pointer"
                                  >
                                    Copy Embed Code
                                  </MenubarItem>
                                  <MenubarItem
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleChatReset();
                                    }}
                                    className="cursor-pointer"
                                  >
                                    Reset Chat
                                  </MenubarItem>
                                </MenubarContent>
                              </MenubarMenu>
                            </Menubar>
                          </div>

                          {/* Chat Messages */}
                          <div className="flex-1 w-full bg-white overflow-hidden">
                            <div className="message-list h-full w-full px-4 overflow-y-auto">
                              {messageList?.length > 0 ? (
                                <ChatMessageList className="text-sm px-0 m-0 h-full">
                                  {messageList?.map((msg, idx) => (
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
                                      ) : msg.role === "embed-calendly" ? (
                                        <div
                                          className="embed-container my-2"
                                          dangerouslySetInnerHTML={{
                                            __html: msg.content,
                                          }}
                                        />
                                      ) : (
                                        <ChatBubble
                                          variant={msg.role === "user" ? "sent" : "received"}
                                          className="w-72 my-2"
                                        >
                                          {msg.role !== "user" && (
                                            <ChatBubbleAvatar
                                              src={aiAgentLogo}
                                              fallback="bot"
                                              className="text-xs w-6 h-6"
                                            />
                                          )}
                                          <div className="flex flex-col">
                                            <ChatBubbleMessage
                                              variant={msg.role === "user" ? "sent" : "received"}
                                              className="px-2 py-1"
                                              dangerouslySetInnerHTML={{ __html: autoLinkMd(msg.content) }}
                                              tokenCount={msg.total_tokens}
                                              inputTokens={msg.input_tokens}
                                              outputTokens={msg.output_tokens}
                                            />
                                            {msg.role === "user" ? (
                                              <ChatBubbleTimestamp
                                                timestamp={msg.created_at}
                                                className={cn(
                                                  "text-xs text-gray-500",
                                                  msg.role === "user" ? "text-right" : "text-left"
                                                )}
                                              />
                                            ) : (
                                              <div className="flex flex-row justify-start gap-2">
                                                <ChatBubbleTimestamp
                                                  timestamp={msg.created_at}
                                                  className={cn(
                                                    "text-xs text-gray-500",
                                                    msg.role === "user" ? "text-right" : "text-left"
                                                  )}
                                                />
                                              </div>
                                            )}
                                          </div>
                                        </ChatBubble>
                                      )}
                                    </React.Fragment>
                                  ))}

                                  {msgLoad && (
                                    <ChatBubble variant="received" className="my-2">
                                      <ChatBubbleAvatar
                                        src={aiAgentLogo}
                                        fallback="bot"
                                        className="text-xs w-6 h-6"
                                      />
                                      <div className="flex flex-col">
                                        <ChatBubbleMessage
                                          isLoading
                                          className="px-2 py-1"
                                        />
                                      </div>
                                    </ChatBubble>
                                  )}

                                  <div ref={messagesEndRef} />
                                </ChatMessageList>
                              ) : (
                                <div className="placeholder flex flex-col items-center justify-center h-full gap-6 py-8">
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
                                      {previewTitle || "Ready to connect with us?"}
                                    </h2>
                                    <p className="text-sm text-gray-600 mb-6">
                                      {previewDescription ||
                                        "Start the conversation to receive assistance or ask questions."}
                                    </p>
                                  </div>

                                  {isFormEnabled && (
                                    <div className="w-full max-w-sm">
                                      <div className="max-h-[200px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                                        {parameters.map((param, index) => (
                                          <div key={index} className="mb-3">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                              {param?.field_name}:
                                            </label>
                                            <input
                                              type="text"
                                              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                              placeholder={`Enter ${param.field_name}`}
                                              value={reqParams[param.name] || ""}
                                              onChange={(e) =>
                                                handleChange(param.name, e.target.value)
                                              }
                                            />
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Input Area */}
                          <div className="w-full border-t bg-white p-4">
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                if (!msgLoad) handleSendMessage();
                              }}
                              className={
                                !startPrev
                                  ? "hidden"
                                  : "relative rounded-lg border bg-white focus-within:ring-1 focus-within:ring-blue-500"
                              }
                            >
                              <ChatInput
                                value={sendMessage}
                                onChange={handleSendMessageChange}
                                onKeyDown={handleKeyDownSubmit}
                                disabled={threadStatus === "closed" || isLimitReached}
                                placeholder="Type your message here..."
                                className="min-h-12 resize-none rounded-lg bg-white border-0 p-3 shadow-none focus-visible:ring-0"
                              />
                              <div className="flex items-center p-3 pt-0">
                                <Button
                                  size="sm"
                                  className={
                                    !startPrev ? "hidden" : "ml-auto gap-1.5"
                                  }
                                  disabled={msgLoad || isLimitReached}
                                  style={{ backgroundColor: themeColor }}
                                >
                                  <RiSendPlane2Line className="size-4" />
                                  Send
                                </Button>
                              </div>
                            </form>
                            <Button
                              onClick={handleStartPrev}
                              style={{ backgroundColor: themeColor }}
                              className={
                                startPrev
                                  ? "hidden"
                                  : "w-full mt-2 flex flex-row gap-2 justify-center items-center"
                              }
                              disabled={prevLoad}
                            >
                              {prevLoad ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white"></div>
                              ) : (
                                <></>
                              )}
                              Start Chat
                            </Button>
                              <div className="flex items-center justify-center mt-2 gap-2">
                                <span className="text-xs text-gray-500">
                                  Powered by Dacoid
                                </span>
                              </div>
                            {/* Logo Bubble */}
                            <div className="absolute bottom-0 right-0 bg-white rounded-full shadow-lg p-2 border border-gray-100 translate-x-1/4 translate-y-1/4">
                              <img src="./icons/image.png" alt="Dacoid" className="h-12 w-12 object-contain" />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      {/* <div className="button-group flex gap-4 w-full justify-center items-center mt-4">
                        <a
                          className="flex flex-row justify-center items-center gap-2 text-blue-600 border border-gray-200 bg-white rounded-lg py-2 px-4 hover:bg-gray-50 hover:text-blue-700 cursor-pointer hover:border-blue-200 transition-colors"
                          target="_blank"
                          href={`${
                            import.meta.env.VITE_FRONTEND_DEPLOY_DOMAIN
                          }/preview/${selectedAccount?.account_id}/${
                            selectedChatbot?.asst_id
                          }`}
                        >
                          <Eye className="w-4 h-4" />
                          <span>Preview chatbot</span>
                        </a>
                        <Button
                          className="text-gray-700 bg-white hover:bg-gray-50 hover:text-gray-900 border border-gray-200 hover:border-gray-300 transition-colors"
                          onClick={handleGenerateEmbedCode}
                        >
                          <CodeXml className="w-4 h-4 mr-2" />
                          <span>Copy embed code</span>
                        </Button>
                      </div> */}
                    </div>
                  </div>
                ) : activeTab === "forms-parameters" ? (
                  <div className="h-full overflow-y-auto">
                    <FormsAndParameters
                      selectedChatbot={selectedChatbot}
                      fetchChatbots={fetchChatbots}
                      handleSelectChatbot={handleSelectChatbot}
                    />
                  </div>
                ) : (
                  <div className="h-full overflow-y-auto">
                    <KnowledgeBase
                      selectedChatbot={selectedChatbot}
                      fetchChatbots={fetchChatbots}
                      setChatbotList={setChatbotList}
                      DrawerClose={DrawerClose}
                    />
                  </div>
                )
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-6 p-8">
                  <img
                    src="./icons/chatbot_empty_list.svg"
                    alt="No chatbot"
                    className="w-48 h-48"
                  />
                  <div className="text-center">
                    <h2 className="text-xl font-semibold text-[#4C4D4F] mb-2">
                      No Chatbot Selected
                    </h2>
                    <p className="text-[#667085] mb-6">
                      Select a chatbot from the list or create a new one to get
                      started
                    </p>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button className="bg-[#3B82F6] hover:bg-[#2563EB]">
                          <Plus className="mr-2 h-4 w-4" /> Create New Chatbot
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                          <div>
                            <DialogTitle>Create Chatbot</DialogTitle>
                            <DialogDescription>
                              Create a new chatbot by filling out the form below.
                            </DialogDescription>
                          </div>
                          <DialogClose asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <X className="h-4 w-4" />
                            </Button>
                          </DialogClose>
                        </DialogHeader>
                        <CreateChatbotForm
                          fetchChatbots={fetchChatbots}
                          chatbot={selectedChatbot}
                          setIsFormEnabled={setIsFormEnabled}
                          isFormEnabled={isFormEnabled}
                          handleSelectChatbot={handleSelectChatbot}
                          onSuccess={() => {
                            fetchChatbots();
                            DialogClose();
                          }}
                        />
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBotsDuplicate;
