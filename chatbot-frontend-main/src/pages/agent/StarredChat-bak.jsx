import { Input } from "@/components/ui/input";
import {
  Search,
  LoaderPinwheel,
  EllipsisVertical,
  SendHorizonal,
  AlertCircle,
} from "lucide-react";
import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "@/api/axios";
import Markdown from "react-markdown";
import { autoLinkMd } from "../../utils/autoLinker";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import Pagination from "./components/Pagination";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { io } from "socket.io-client";
import { useAuth } from "../../components/AuthProvider";
import {
  ChatBubble,
  ChatBubbleAvatar,
  ChatBubbleMessage,
} from "@/components/ui/chat/chat-bubble";
import { ChatMessageList } from "@/components/ui/chat/chat-message-list";
import DraggableBox from "@/components/custom_ui/DraggableBox";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChatBubbleTimestamp } from "../../components/ui/chat/chat-bubble";
import {
  RiChatSmileLine,
  RiNotificationBadgeLine,
  RiArchiveLine,
  RiStarSmileLine,
} from "react-icons/ri";
import { cn } from "@/lib/utils";
import _, { debounce } from "lodash";
import FilterDropdown from "./components/FilterDropdown";
import NoteModal from "./components/NoteModal";
import TranscriptDownload from "./components/TranscriptDownload";
import StarConvo from "./components/StarConvo";

const StarredChat = () => {
  const { toast } = useToast();
  const session = useAuth();
  const { accounts, selectedAccount } = useAuth();
  const [prevAccountId, setPrevAccountId] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();
  const messagesEndRef = useRef(null);
  const searchParams = new URLSearchParams(location.search);
  const socket = useRef(null);

  const [loading, setLoading] = useState(false);
  const [threadList, setThreadList] = useState([]);
  const [selectedThread, setSelectedThread] = useState({});
  const [sendMessage, setSendMessage] = useState("");
  const [msgLoad, setMsgLoad] = useState(false);
  const [takeoverLoad, setTakeoverLoad] = useState(false);
  const [closingThread, setClosingThread] = useState(false);

  const [variables, setVariables] = useState([]);
  const [params, setParams] = useState({});

  //pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [threadsPerPage, setThreadsPerPage] = useState(10); // Define the number of threads per page
  const [totalThreads, setTotalThreads] = useState(0); // To store total thread count
  const [activeButton, setActiveButton] = useState("All conversations");

  const [cannedMessages, setCannedMessages] = useState([]);
  const [showCannedMessages, setShowCannedMessages] = useState(false);
  const [selectedCannedMessageIndex, setSelectedCannedMessageIndex] =
    useState(-1);
  const [filteredCannedMessages, setFilteredCannedMessages] = useState([]);
  const [aiAgentLogo, setAIAgentLogo] = useState(null);
  const [searchInput, setSearchInput] = useState(""); // Add state for search input
  const [searchResults, setSearchResults] = useState([]); // Add state for search results
  const [displayedResults, setDisplayedResults] = useState([]); // Current page results
  const [searchPage, setSearchPage] = useState(1); // Track search page

  const [apiParams, setApiParams] = useState({}); // Add state for API parameters
  const [accountId, setAccountId] = useState(null);

  //float states and functions
  const [boxes, setBoxes] = useState([]);
  const [boxCount, setBoxCount] = useState(0);

  // Move resetState definition before its usage
  const resetState = useCallback(() => {
    setThreadList([]);
    setSelectedThread({});
    setSendMessage("");
    setVariables([]);
    setParams({});
    setActiveButton("All conversations");
    setDisplayedResults([]);
  }, []);

  const fetchThreads = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        if (!selectedAccount?.account_id) {
          return;
        }

        let url = `/thread/account/${selectedAccount.account_id}/search?star=true&`;
        const queryParams = new URLSearchParams();
        // Add API params
        Object.entries(apiParams).forEach(([key, value]) => {
          if (value) {
            queryParams.append(key, value);
          }
        });

        // Add pagination params
        queryParams.append("page", page);
        queryParams.append("limit", threadsPerPage);

        url += queryParams.toString();
        console.log("[DEBUG] URL:", url);

        const response = await axios.get(url, {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        });

        if (response.status === 200 && response.data) {
          const { threads = [], total = 0 } = response.data;

          if (!Array.isArray(threads)) {
            console.error("Threads is not an array:", threads);
            return;
          }

          setThreadList(threads);
          setTotalThreads(total);
          setDisplayedResults(threads);

          // if (threads.length > 0 && !selectedThread?.thread_id) {
          if (threads.length > 0) {
            const firstThread = threads[0];
            setSelectedThread(firstThread);
            setVariables(firstThread.variables || []);
            setParams(firstThread.params || {});
          } else {
            setSelectedThread({});
            setVariables([]);
            setParams({});
          }
        }
      } catch (error) {
        console.error("Error fetching threads:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to fetch threads. Please try again.",
        });
      } finally {
        setLoading(false);
      }
    },
    [
      selectedAccount?.account_id,
      apiParams,
      threadsPerPage,
      session.user.access_token,
      selectedThread?.thread_id,
    ]
  );

  // Initial page load effect - keep this separate
  useEffect(() => {
    // Fetch current page from URL on mount
    const page = searchParams.get("page");
    if (page) {
      setCurrentPage(Number(page));
    } else {
      setCurrentPage(1);
    }
  }, []); // Run only on mount

  // Consolidated fetch and URL update effect
  useEffect(() => {
    const updateUrlAndFetch = async () => {
      // Update URL parameters without triggering a re-render
      const params = new URLSearchParams(location.search);
      params.set("page", currentPage);
      params.set("limit", threadsPerPage);

      if (searchInput.trim()) {
        params.set("search", searchInput);
      } else {
        params.delete("search");
      }

      if (selectedThread?.thread_id) {
        params.set("thread_id", selectedThread.thread_id);
      }

      const newUrl = `${location.pathname}?${params.toString()}`;
      if (location.search !== newUrl) {
        navigate(newUrl, { replace: true });
      }

      // Only fetch if we have an account
      if (selectedAccount?.account_id) {
        await fetchThreads(currentPage);
      }
    };

    updateUrlAndFetch();
  }, [currentPage, threadsPerPage, apiParams, selectedAccount?.account_id]); // Minimal dependencies

  // Separate search effect with debounce
  useEffect(() => {
    const debouncedSearch = debounce((value) => {
      if (value.length >= 3 || value.length === 0) {
        setApiParams((prev) => ({ ...prev, search: value }));
      }
    }, 500);

    debouncedSearch(searchInput);
    return () => debouncedSearch.cancel();
  }, [searchInput]);

  // Account change effect - simplified
  useEffect(() => {
    if (selectedAccount?.account_id !== prevAccountId) {
      setPrevAccountId(selectedAccount?.account_id);
      resetState();
      setCurrentPage(1);
    }
  }, [selectedAccount?.account_id, prevAccountId, resetState]);

  const addNewBox = useCallback(
    (thread) => {
      const exist = boxes.find((box) => box.id === thread.thread_id);
      if (exist) {
        toast({
          variant: "destructive",
          title: "Uh oh! Something went wrong.",
          description: "Thread is already Floating",
        });
      } else {
        setBoxCount((prevCount) => prevCount + 1);
        setBoxes((prevBoxes) => [
          ...prevBoxes,
          {
            id: thread.thread_id,
            thread,
            content: `This is box ${boxCount + 1}`,
          },
        ]);
      }
    },
    [boxes, boxCount, toast]
  );

  const closeBox = useCallback(
    (id, thread) => {
      setBoxes((prevBoxes) => prevBoxes.filter((box) => box.id !== id));
      if (selectedThread.thread_id === thread.thread_id) {
        setSelectedThread(thread);
      }
      setThreadList((prev) =>
        prev.thread_id === thread.thread_id ? thread : prev
      );
    },
    [selectedThread]
  );

  const updateThreadOnBoxClose = useCallback((thread) => {
    if (thread && thread.thread_id) {
      setThreadList((prev) =>
        prev.map((t) => (t.thread_id === thread.thread_id ? thread : t))
      );
    }
  }, []);

  // Optimize handleCloseThread with useCallback
  const handleCloseThread = useCallback(async () => {
    setClosingThread(true);
    try {
      const response = await axios.patch(
        `/thread/${selectedThread.thread_id}/close`,
        {},
        {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        }
      );
      if (response.status === 200) {
        // Update thread status locally
        setSelectedThread((prev) => ({ ...prev, status: "closed" }));
        setThreadList((prev) =>
          prev.map((thread) =>
            thread.thread_id === response.data.thread_id
              ? { ...thread, status: "closed" }
              : thread
          )
        );
        toast({
          title: "Success",
          description: "Thread closed successfully",
        });
      }
    } catch (error) {
      console.error("Error closing thread:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to close thread. Please try again.",
      });
    } finally {
      setClosingThread(false);
    }
  }, [selectedThread?.thread_id, session.user.access_token, toast]);

  // Optimize handleDeleteThread with useCallback
  const handleDeleteThread = useCallback(async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this thread? This action cannot be undone."
    );
    if (!confirmDelete) {
      return;
    }
    try {
      const response = await axios.delete(
        `/thread/${selectedThread.thread_id}`,
        {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        }
      );
      if (response.status === 200) {
        // Remove the deleted thread from the list
        setThreadList((prev) =>
          prev.filter((thread) => thread.thread_id !== selectedThread.thread_id)
        );

        // Clear the selected thread
        setSelectedThread({});
        setVariables([]);
        setParams({});

        // Remove thread_id from URL
        searchParams.delete("thread_id");
        navigate(`${location.pathname}?${searchParams.toString()}`);

        toast({
          title: "Success",
          description: "Thread deleted successfully",
        });

        // Refresh the thread list
        fetchThreads(currentPage);
      }
    } catch (error) {
      console.error("Error deleting thread:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete thread. Please try again.",
      });
    }
  }, [
    selectedThread?.thread_id,
    session.user.access_token,
    location.pathname,
    navigate,
    searchParams,
    currentPage,
    fetchThreads,
    toast,
  ]);

  // Memoize the scrollToBottom function
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messagesEndRef]);

  useEffect(() => {
    scrollToBottom(); // Scrolls to bottom when new message is added
  }, [selectedThread]);

  const handleSelectThread = useCallback(
    (thread) => {
      setSelectedThread(thread);
      searchParams.set("thread_id", thread.thread_id);
      navigate(`${location.pathname}?${searchParams.toString()}`);
      setVariables(thread.variables || []);
      setParams(thread.params);
    },
    [navigate, location.pathname, searchParams]
  );

  // Global state changes: account change
  // Fetch threads when selected account changes
  useEffect(() => {
    if (selectedAccount && selectedAccount.account_id !== prevAccountId) {
      setPrevAccountId(selectedAccount.account_id);
      searchParams.set("account", selectedAccount.account_id);
      searchParams.delete("thread_id");
      const newUrl = `${location.pathname}?${searchParams.toString()}`;
      if (location.search !== newUrl) {
        navigate(newUrl, { replace: true });
      }
      resetState();
      setCurrentPage(1); // Reset to first page when account changes
      fetchThreads(1);
    }
  }, [selectedAccount]);

  // Optimize handleThreadsPerPageChange with useCallback
  const handleThreadsPerPageChange = useCallback((e) => {
    setThreadsPerPage(Number(e.target.value));
    setCurrentPage(1); // Reset to first page when limit changes
  }, []);

  const handleAgentTakeover = useCallback(async () => {
    setTakeoverLoad(true);
    try {
      const response = await axios.patch(
        `/thread/${selectedAccount.account_id}/${selectedThread.asst_id}/${selectedThread.thread_id}/takeover/${session.user.user.id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        }
      );
      if (response.status === 200) {
        setSelectedThread(response.data.response);
        setThreadList((prev) =>
          prev.map((thread) => {
            if (thread.thread_id === response.data.response.thread_id) {
              return response.data.response;
            } else {
              return thread;
            }
          })
        );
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
  }, [
    selectedAccount?.account_id,
    selectedThread?.asst_id,
    selectedThread?.thread_id,
    session.user.user.id,
    session.user.access_token,
  ]);

  // Initialize WebSocket connection and join room
  useEffect(() => {
    setMsgLoad(false);
    socket.current = io(import.meta.env.VITE_BASE_URL_BACKEND_SERVER, {
      transports: ["websocket"], // Specify the transport method
      withCredentials: true, // Necessary if your server uses credentials
    }); // Replace with your WebSocket server URL

    // Join room function to reuse
    const joinRoom = (threadId) => {
      if (threadId) {
        socket.current.emit("join", `thread-${threadId}`);
      }
    };

    // Event handlers
    const handleNewThread = (thread) => {
      setThreadList((prevThreadList) => {
        const existingIndex = prevThreadList.findIndex(
          (existingThread) => existingThread.thread_id === thread.thread_id
        );

        if (existingIndex !== -1) {
          // Update the existing thread
          const updatedThreadList = [...prevThreadList];
          updatedThreadList[existingIndex] = thread;
          return updatedThreadList;
        }

        const audio = new Audio("/message-alert.mp3");
        audio.play();

        // Add the new thread to the top of the list
        return [thread, ...prevThreadList];
      });
    };

    const handleLeadMessage = (message) => {
      setSelectedThread((prev) => ({
        ...prev,
        messages: [...prev.messages, message.message],
      }));
      setLoading(false);
    };

    const handleChatMessage = (message) => {
      setSelectedThread((prev) => ({
        ...prev,
        messages: [...prev.messages, message.message],
      }));
      setMsgLoad(false);
    };

    const handleToolSubmit = (msg) => {
      if (msg.tool_name === "calendly_book") {
        const calendly = `
                    <div class="calendly-inline-widget" data-url="${msg.data.book_link}" style="min-width:40px;height:700px;"></div>
                    `;
        setSelectedThread((prev) => ({
          ...prev,
          messages: [
            ...prev.messages,
            { role: "embed-calendly", content: calendly },
          ],
        }));
        const script = document.createElement("script");
        script.src = "https://assets.calendly.com/assets/external/widget.js";
        script.async = true;
        document.body.appendChild(script);
        script.onload = () => {};
      }
    };

    // Setup event listeners
    socket.current.on("new_thread", handleNewThread);
    socket.current.on("lead_msg", handleLeadMessage);
    socket.current.on("chat_msg", handleChatMessage);
    socket.current.on("tool_submit", handleToolSubmit);

    // Join room when selectedThread changes
    if (selectedThread?.thread_id) {
      joinRoom(selectedThread.thread_id);
    }

    // Clean up on unmount or when selectedThread changes
    return () => {
      if (socket.current) {
        socket.current.off("new_thread", handleNewThread);
        socket.current.off("lead_msg", handleLeadMessage);
        socket.current.off("chat_msg", handleChatMessage);
        socket.current.off("tool_submit", handleToolSubmit);
        socket.current.disconnect();
      }
    };
  }, [selectedThread?.thread_id]);

  const handleSendMessage = useCallback(async () => {
    if (!sendMessage) return;

    const newMsg = {
      content: sendMessage,
      role: "agent",
      created_at: new Date().toISOString(),
    };
    setSelectedThread((prev) => ({
      ...prev,
      messages: [...prev.messages, newMsg],
    }));

    try {
      const response = await axios.post(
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
      // Clear the input field
      setSendMessage("");
      setMsgLoad(true);
    }
  }, [
    sendMessage,
    selectedThread?.thread_id,
    session.user.access_token,
    toast,
  ]);

  const handleLabelClick = useCallback((label) => {
    setActiveButton(label);
  }, []);

  // Calculate badge counts only when threadList or session.user.id changes
  const calculateBadgeCounts = useMemo(() => {
    const allConversations = threadList.length;
    const unassigned = threadList.filter(
      (thread) => thread.agent?.id === "NA"
    ).length;
    const assignedToMe = threadList.filter(
      (thread) => thread.agent?.id === session.user.id
    ).length;
    const closed = threadList.filter(
      (thread) => thread.status === "closed" || thread.status === "timeout"
    ).length;

    return {
      allConversations,
      unassigned,
      assignedToMe,
      closed,
    };
  }, [threadList, session.user.id]);

  // Memoize agentSidebar to prevent unnecessary recalculations
  const agentSidebar = useMemo(
    () => [
      {
        icon: <RiChatSmileLine />,
        label: "All conversations",
        badgeCount: calculateBadgeCounts.allConversations,
      },
      {
        icon: <RiNotificationBadgeLine />,
        label: "Unassigned",
        badgeCount: calculateBadgeCounts.unassigned,
      },
      {
        icon: <RiStarSmileLine />,
        label: "Assigned to me",
        badgeCount: calculateBadgeCounts.assignedToMe,
      },
      {
        icon: <RiArchiveLine />,
        label: "Closed",
        badgeCount: calculateBadgeCounts.closed,
      },
    ],
    [calculateBadgeCounts]
  );

  const fetchCannedMessages = useCallback(async () => {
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
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load canned messages.",
      });
    }
  }, [selectedAccount?.account_id, session.user.access_token, toast]);

  const handleSendMessageChange = useCallback(
    (e) => {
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
    },
    [cannedMessages]
  );

  const insertCannedMessage = useCallback((message) => {
    setSendMessage(message);
    setShowCannedMessages(false);
  }, []);

  const handleKeyDown = useCallback(
    (e) => {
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
    },
    [
      showCannedMessages,
      filteredCannedMessages,
      selectedCannedMessageIndex,
      insertCannedMessage,
    ]
  );

  useEffect(() => {
    if (selectedAccount && selectedAccount.account_id) {
      fetchCannedMessages();
      setAccountId(selectedAccount.account_id);
    }
  }, [selectedAccount]);

  const fetchBotSettings = useCallback(
    async (asst_id) => {
      try {
        console.log(
          "Fetching settings for (agent page):",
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

          // Store AI agent logo
          console.log("Settings:", settings);
          setAIAgentLogo(settings?.aiAgentLogo || null);
        }
      } catch (error) {
        console.error("Error fetching bot settings:", error);
      }
    },
    [session.selectedAccount?.account_id, session.user?.access_token]
  );

  useEffect(() => {
    if (selectedThread?.asst_id) {
      fetchBotSettings(selectedThread.asst_id);
    }
  }, [selectedThread?.asst_id, fetchBotSettings]);

  const formatRelativeTime = useCallback((dateString) => {
    const now = new Date();
    const creationDate = new Date(dateString);
    const diffInMilliseconds = now - creationDate;
    const diffInMinutes = Math.floor(diffInMilliseconds / (1000 * 60));
    const diffInHours = Math.floor(diffInMilliseconds / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMilliseconds / (1000 * 60 * 60 * 24));

    // Format the full date for tooltip
    const fullDateFormat = creationDate.toLocaleString("en-US", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    // Determine relative time display
    let relativeTime;
    if (diffInMinutes < 60) {
      relativeTime = `${diffInMinutes} min${
        diffInMinutes !== 1 ? "s" : ""
      } ago`;
    } else if (diffInHours < 24) {
      relativeTime = `${diffInHours} hour${diffInHours !== 1 ? "s" : ""} ago`;
    } else if (diffInDays === 1) {
      relativeTime = "Yesterday";
    } else {
      relativeTime = creationDate.toLocaleDateString(navigator.language, {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }

    return { relativeTime, fullDateFormat };
  }, []);

  return (
    <div className="grid grid-cols-8 h-[calc(100vh-57px)] bg-white overflow-y-scroll w-full">
      {/* Active Conversations */}
      <div className="col-span-2 border-r h-[calc(100vh-57px)] overflow-y-scroll">
        <div className="flex items-center gap-2.5 p-3 border-b border-[#E6EBF0] h-[50px]">
          <span className="text-[#101828] text-base font-medium pl-3 pb-1">
            Active Conversations
          </span>
        </div>
        <div className="h-14 flex justify-between items-center border-b px-4 ">
          <div className="relative flex items-center flex-grow max-w-lg">
            <img
              src="./icons/search-line.svg"
              alt="Search Icon"
              className="absolute left-3 w-5 h-5 text-muted-foreground"
            />
            <Input
              placeholder="Search"
              className="pl-10 pr-4 h-10 w-full rounded-md border border-gray-300"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)} // Update search input state on change
            />
          </div>
          {/* Page Limit drop down */}
          <select
            className="h-10 px-3 ml-3 bg-white border border-gray-300 rounded-md"
            value={threadsPerPage}
            onChange={handleThreadsPerPageChange}
          >
            {[10, 20, 30, 40, 50].map((limit) => (
              <option key={limit} value={limit}>
                {limit}
              </option>
            ))}
          </select>
        </div>
        <FilterDropdown account={accountId} setApiParams={setApiParams} />
        <div
          className={`${
            loading
              ? "flex justify-center items-center"
              : "max-h-[60%] overflow-y-scroll"
          }`}
        >
          {loading ? (
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500"></div>
          ) : displayedResults.length === 0 ? (
            <div className="flex justify-center items-start h-full pt-4">
              <p className="text-gray-500 text-lg">No threads available.</p>
            </div>
          ) : (
            (() => {
              const displayedThreads = displayedResults;

              return displayedThreads.map((thread) => (
                <div
                  key={thread._id}
                  className={`card w-full py-2 px-2 flex flex-row justify-center items-center gap-2 cursor-pointer border-b ${
                    thread._id === selectedThread?._id
                      ? "bg-blue-50 border-l-2 border-l-blue-500"
                      : "bg-white"
                  }`}
                >
                  <div
                    className="w-full overflow-hidden"
                    onClick={() => handleSelectThread(thread)}
                  >
                    <h3 className="text-text_primary flex justify-between font-medium text-[13px]">
                      {thread.lead_name || "Unknown"}
                      {thread.creation_date && (
                        <div
                          className="text-text_gray font-medium text-[13px]"
                          title={
                            formatRelativeTime(thread.creation_date)
                              .fullDateFormat
                          }
                        >
                          {
                            formatRelativeTime(thread.creation_date)
                              .relativeTime
                          }
                        </div>
                      )}
                    </h3>
                    <span className="text-text_gray font-medium text-[12px]">
                      Status: {thread.status || "Unknown"}
                    </span>
                    <p className="text-text_gray font-medium text-[12px]">
                      {thread.messages && thread.messages.length > 0
                        ? thread.messages[
                            thread.messages.length - 1
                          ].content.slice(0, 30)
                        : "No messages yet"}
                      ...
                    </p>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    {/* Three Dots (Menubar) */}
                    <Menubar className="bg-transparent border-none shadow-none pb-3">
                      <MenubarMenu>
                        <MenubarTrigger className="p-0 m-0">
                          <EllipsisVertical className="h-5 w-5 text-slate-400" />
                        </MenubarTrigger>
                        <MenubarContent>
                          <MenubarItem
                            onClick={() => handleDeleteThread(thread)}
                          >
                            Delete
                          </MenubarItem>
                        </MenubarContent>
                      </MenubarMenu>
                    </Menubar>

                    {/* Star Icon (Only if thread is starred) */}
                    {thread.starred && (
                      <img
                        src="./icons/star.svg"
                        alt="Starred"
                        className="h-4 w-4"
                      />
                    )}
                  </div>
                </div>
              ));
            })()
          )}
        </div>
        <Pagination
          displayedResults={displayedResults}
          searchPage={searchPage}
          setSearchPage={setSearchPage}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalThreads={totalThreads}
          threadsPerPage={threadsPerPage}
          fetchThreads={fetchThreads}
        />
      </div>
      {/* Chat Section */}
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
                              <ChatBubbleTimestamp
                                timestamp={msg.created_at}
                                className={cn(
                                  msg.role === "user"
                                    ? "text-left"
                                    : "text-right"
                                )}
                              />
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
      {/* Parameters and Variables */}
      <div className="col-span-2 h-[calc(100vh-57px)] overflow-auto">
        <Tabs defaultValue="parameters">
          <TabsList className="w-full h-[50px] border-b bg-white rounded-none flex justify-start pb-2 px-4 ">
            <TabsTrigger
              value="parameters"
              className="relative text-base data-[state=active]:bg-blue-50 data-[state=active]:shadow-none data-[state=active]:text-blue-700 px-4 py-2"
            >
              Parameters
            </TabsTrigger>

            <TabsTrigger
              value="variables"
              className="relative text-base data-[state=active]:bg-blue-50 data-[state=active]:shadow-none data-[state=active]:text-blue-700 px-4 py-2"
            >
              Variables
            </TabsTrigger>
          </TabsList>

          <TabsContent value="parameters" className="flex flex-col p-4">
            {Object.entries(params || {}).length === 0 ? (
              <div className="text-sm text-slate-500">
                No parameters to show
              </div>
            ) : (
              Object.entries(params || {}).map(([key, value], i) => (
                <div
                  key={i}
                  className="flex w-full space-x-2 items-center pb-6"
                >
                  <span className="text-slate-500 text-sm font-semibold">
                    {key}:
                  </span>
                  <span className="max-w-[70vw] px-2 text-sm bg-blue-200 rounded-full text-slate-600 truncate">
                    {value || "N/A"}
                  </span>
                </div>
              ))
            )}
          </TabsContent>

          <TabsContent value="variables" className="flex flex-col p-4">
            {variables?.length === 0 ? (
              <div className="text-sm text-slate-500">No variables to show</div>
            ) : (
              variables?.map((variable, i) => (
                <div
                  key={i}
                  className="flex w-full space-x-2 items-center pb-6"
                >
                  {variable?.icon && (
                    <img src={variable.icon} alt="icon" className="h-6 w-6" />
                  )}
                  <span className="text-slate-500 text-sm">
                    {variable?.name}:
                  </span>
                  <span className="max-w-[70vw] px-2 text-sm bg-blue-200 rounded-full text-slate-600 truncate">
                    {variable?.value || "N/A"}
                  </span>
                </div>
              ))
            )}
          </TabsContent>
        </Tabs>
        <div className="bg-white rounded-lg shadow-md p-2">
          <div className="mb-6 border-b pb-2">
            <h2 className="text-lg font-semibold text-gray-800">Details</h2>
          </div>

          <div className="mb-6 border p-2 rounded-md">
            <h3 className="text-md font-semibold text-gray-700 mb-2">
              General Info
            </h3>
            <ul className="list-none space-y-2">
              <li>
                <span className="font-medium text-gray-600">Visitor:</span>{" "}
                {selectedThread.lead_name}
              </li>
              <li>
                <span className="font-medium text-gray-600">Timezone:</span>{" "}
                {selectedThread.client_details?.timezone || "N/A"}
              </li>
            </ul>
          </div>

          <div className="mb-6 border p-2 rounded-md">
            <h3 className="text-md font-semibold text-gray-700 mb-2">
              Chat Info
            </h3>
            <ul className="list-none space-y-2">
              {/* <li>
                <span className="font-medium text-gray-600">Chat ID:</span> {selectedThread.thread_id}
              </li> */}
              <li>
                <span className="font-medium text-gray-600">
                  Chat Created :
                </span>
                {new Date(selectedThread.creation_date).toLocaleString(
                  navigator.language,
                  {
                    year: "numeric",
                    month: "short", // "Jan", "Feb", etc.
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: true, // Ensures AM/PM format
                  }
                ) || "N/A"}
              </li>
              <li>
                <span className="font-medium text-gray-600">Status:</span>{" "}
                {selectedThread.status}
              </li>
            </ul>
          </div>

          <div className="mb-6 border p-2 rounded-md">
            <h3 className="text-md font-semibold text-gray-700 mb-2">
              Client Info
            </h3>
            <ul className="list-none space-y-2">
              <li>
                <span className="font-medium text-gray-600">IP Address:</span>{" "}
                {selectedThread.client_details?.ip || "N/A"}
              </li>
              <li>
                <span className="font-medium text-gray-600">OS/Device:</span>{" "}
                {selectedThread.client_details?.os || "N/A"} /{" "}
                {selectedThread.client_details?.device || "N/A"}
              </li>
              <li>
                <span className="font-medium text-gray-600">Browser:</span>{" "}
                {selectedThread.client_details?.browser || "N/A"}
              </li>
              <li>
                <span className="font-medium text-gray-600">User Agent:</span>{" "}
                {selectedThread.client_details?.userAgent || "N/A"}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
export default StarredChat;
