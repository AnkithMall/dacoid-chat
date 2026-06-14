import React, { useState, useEffect, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "@/api/axios";
import { useAuth } from "../../components/AuthProvider";
import { useToast } from "@/hooks/use-toast";
import _, { debounce } from "lodash";
import ActiveConversation from "./components/ActiveConversation";
import ChatSection from "./components/ChatSection";
import ParametersAndVariables from "./components/ParametersAndVariables";

const AgentPage2 = ({ isStarred = false }) => {
  const { toast } = useToast();
  const session = useAuth();
  const { accounts, selectedAccount } = useAuth();
  const [prevAccountId, setPrevAccountId] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();
  const messagesEndRef = useRef(null);
  const searchParams = new URLSearchParams(location.search);
  const [loading, setLoading] = useState(false);
  const [threadList, setThreadList] = useState([]);
  const [selectedThread, setSelectedThread] = useState({});
  const [botName, setBotName] = useState("");
  const [sendMessage, setSendMessage] = useState("");
  const [msgLoad, setMsgLoad] = useState(false);
  const [closingThread, setClosingThread] = useState(false);

  const [variables, setVariables] = useState([]);
  const [params, setParams] = useState({});

  //pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [threadsPerPage, setThreadsPerPage] = useState(10);
  const [totalThreads, setTotalThreads] = useState(0);
  const [activeButton, setActiveButton] = useState("All conversations");

  const [cannedMessages, setCannedMessages] = useState([]);
  const [aiAgentLogo, setAIAgentLogo] = useState(null);
  const [searchInput, setSearchInput] = useState("");
  const [displayedResults, setDisplayedResults] = useState([]);
  const [searchPage, setSearchPage] = useState(1);

  const [apiParams, setApiParams] = useState({});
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
          console.log("No selected account in agentpage2",selectedAccount);
          
          return;
        }

        console.log("selected account inagentpage2",selectedAccount);

        let url = `/thread/account/${selectedAccount.account_id}/search?${
          isStarred ? "star=true&" : ""
        }`;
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

          if (threads.length > 0) {
            const firstThread = threads[0];
            setSelectedThread(firstThread);
            console.log("FIRST THREAD", firstThread);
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

  const fetchBotName = useCallback(async (asst_id) => {
    try {
      
      const response = await axios.get(`/bot/find_bot/${asst_id}`, {
        headers: {
          Authorization: `Bearer ${session.user.access_token}`,
        },
      });
      
      if (response.status === 200 && response.data) {
        setBotName(response.data.name || "");
      }
    } catch (error) {
      console.error("Error fetching bot name:", error);
      setBotName("N/A");
    }
  }, [session.user.access_token]);

  const lastFetchedAsstIdRef = useRef(null);
  useEffect(() => {
    if (
      selectedThread?.asst_id &&
      selectedThread.asst_id !== lastFetchedAsstIdRef.current
    ) {
      lastFetchedAsstIdRef.current = selectedThread.asst_id;
      fetchBotName(selectedThread.asst_id);
    }
  }, [selectedThread?.asst_id, fetchBotName]);

  
  return (
    <div className="grid grid-cols-8 h-[calc(100vh-57px)] bg-white overflow-y-scroll w-full">
      {/* Active Conversations */}
      <ActiveConversation
        searchInput={searchInput}
        setSearchInput={setSearchInput}
        setApiParams={setApiParams}
        accountId={accountId}
        loading={loading}
        displayedResults={displayedResults}
        handleDeleteThread={handleDeleteThread}
        searchPage={searchPage}
        setSearchPage={setSearchPage}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalThreads={totalThreads}
        threadsPerPage={threadsPerPage}
        setThreadsPerPage={setThreadsPerPage}
        fetchThreads={fetchThreads}
        selectedThread={selectedThread}
        handleSelectThread={handleSelectThread}
      />
      {/* Chat Section */}
      <ChatSection
        selectedThread={selectedThread}
        sendMessage={sendMessage}
        setSendMessage={setSendMessage}
        msgLoad={msgLoad}
        boxes={boxes}
        handleCloseThread={handleCloseThread}
        handleDeleteThread={handleDeleteThread}
        fetchThreads={fetchThreads}
        loading={loading}
        messagesEndRef={messagesEndRef}
        aiAgentLogo={aiAgentLogo}
        cannedMessages={cannedMessages}
      />
      {/* Parameters and Variables */}
      <ParametersAndVariables
        params={params}
        variables={variables}
        selectedThread={selectedThread}
        botName={botName}
      />
    </div>
  );
};

export default AgentPage2;
