import { Input } from "@/components/ui/input"
import { Search, LoaderPinwheel, EllipsisVertical, SendHorizonal, AlertCircle } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from '@/api/axios'
import Markdown from "react-markdown";
import { autoLinkMd } from "../../utils/autoLinker";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    CardFooter
} from "@/components/ui/card"
import {
    Menubar,
    MenubarContent,
    MenubarItem,
    MenubarMenu,
    MenubarSeparator,
    MenubarShortcut,
    MenubarTrigger,
} from "@/components/ui/menubar"
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
  } from "@/components/ui/pagination"
  

import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { io } from "socket.io-client";
import { useAuth } from "../../components/AuthProvider";
import { ChatBubble, ChatBubbleAvatar, ChatBubbleMessage } from '@/components/ui/chat/chat-bubble'
import { ChatMessageList } from '@/components/ui/chat/chat-message-list'
import DraggableBox from '@/components/custom_ui/DraggableBox';
import { useToast } from "@/hooks/use-toast";
import {marked} from "marked";


const AgentPage = () => {
    const { toast } = useToast()
    const session = useAuth()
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
    const [threadsPerPage] = useState(10); // Define the number of threads per page
    const [totalThreads, setTotalThreads] = useState(0); // To store total thread count

    useEffect(() => {
        // Fetch current page from URL on mount
        const page = searchParams.get('page');
        if (page) {
            setCurrentPage(Number(page)); // Initialize currentPage from URL
        } else {
            setCurrentPage(1); // Default to page 1 if no parameter is found
        }
    }, []);
    

    //float states and functions
    const [boxes, setBoxes] = useState([]);
    const [boxCount, setBoxCount] = useState(0);


    const addNewBox = (thread) => {
        console.log("BoxThread ",thread);
        const exist = boxes.find(box => box.id === thread.thread_id)
        if(exist){
            console.error("Already Created!");
            
            toast({
                variant: "destructive",
                title: "Uh oh! Something went wrong.",
                description: "Thread is already Floating"
              })
        }else{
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
      };

      const closeBox = (id,thread) => {
        setBoxes((prevBoxes) => prevBoxes.filter((box) => box.id !== id));
        if(selectedThread.thread_id === thread.thread_id){
            setSelectedThread(thread)
        }
        setThreadList(prev => prev.thread_id === thread.thread_id ? thread:prev) ;
      };
    const updateThreadOnBoxClose = (thread) => {
        
    }

    //Thread Close
    const handleCloseThread = async () => {
        setClosingThread(true);
        try {
            const response = await axios.patch(`/thread/${selectedThread.thread_id}/close`, {}, {
                headers: {
                    'Authorization': `Bearer ${session.user.access_token}`
                }
            });
            if (response.status === 200) {
                console.log("Thread closed:", response.data);
                // Update thread status locally
                setSelectedThread(prev => ({ ...prev, status: 'closed' }));
                setThreadList(prev => prev.map(thread =>
                    thread.thread_id === response.data.thread_id
                        ? { ...thread, status: 'closed' }
                        : thread
                ));
                alert("Thread Closed Successfully!")
            }
        } catch (error) {
            console.error("Error closing thread:", error);
        } finally {
            setClosingThread(false);
        }
    };

    //Thread Delete
    const handleDeleteThread = async () => {
        const confirmDelete = window.confirm("Are you sure you want to delete this thread? This action cannot be undone.");
        if (!confirmDelete) {
            return;
        }
        try {
            const response = await axios.delete(`/thread/${selectedThread.thread_id}`, {
                headers: {
                    'Authorization': `Bearer ${session.user.access_token}`
                }
            });
            if (response.status === 200) {
                // Remove the deleted thread from the list
                setThreadList(prev => prev.filter(thread => thread.thread_id !== selectedThread.thread_id));
                
                // Clear the selected thread
                setSelectedThread({});
                setVariables([]);
                setParams({});
                
                // Remove thread_id from URL
                searchParams.delete('thread_id');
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
    };

    //chat preview scroll to end functiona
    const scrollToBottom = () => {
        // messagesEndRef.current?.scrollTo({
        //     top: messagesEndRef.current.scrollHeight,
        //     behavior: 'smooth',
        // });
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

    };
    useEffect(() => {
        console.log("ref = ", messagesEndRef);

        scrollToBottom();  // Scrolls to bottom when new message is added
    }, [selectedThread]);

    const handleSelectThread = (thread) => {
        setSelectedThread(thread)
        console.log("selected thread ", thread);
        searchParams.set('thread_id', thread.thread_id);
        navigate(`${location.pathname}?${searchParams.toString()}`);
        setVariables(thread.variables || [])
        setParams(thread.params)
    }
    useEffect(() => {
        // Update URL when currentPage changes
        searchParams.set('page', currentPage);
        searchParams.delete('thread_id')
        navigate(`${location.pathname}?${searchParams.toString()}`, { replace: true });
        
        fetchThreads(currentPage)
    }, [currentPage])

    //Global state changes: account change
    // Fetch threads when selected account changes
    useEffect(() => {
        if (selectedAccount && selectedAccount.account_id !== prevAccountId) {
            setPrevAccountId(selectedAccount.account_id);
            searchParams.set('account', selectedAccount.account_id);
            searchParams.delete('thread_id');
            navigate(`${location.pathname}?${searchParams.toString()}`, { replace: true });
            resetState();
            setCurrentPage(1); // Reset to first page when account changes
            fetchThreads(1);
        }
    }, [selectedAccount]);

    // Function to reset all states
    const resetState = () => {
        setThreadList([]);
        setSelectedThread({});
        setSendMessage('')
        setVariables([])
        setParams({})
    };

    const fetchThreads = async (page = 1) => {
        setLoading(true);
        try {
            console.log("Fetching threads with account:", selectedAccount?.account_id);
            const response = await axios.get(`/thread/account/${selectedAccount.account_id}`, {
                params: {
                    page,
                    limit: threadsPerPage,
                },
                headers: {
                    'Authorization': `Bearer ${session.user.access_token}`
                }
            });
            console.log("Raw API response:", response);
            
            if (response.status === 200 && response.data) {
                const { threads = [], totalCount = 0 } = response.data;
                console.log("Parsed threads:", threads);
                console.log("Total count:", totalCount);
                
                if (!Array.isArray(threads)) {
                    console.error("Threads is not an array:", threads);
                    return;
                }
                
                setThreadList(threads);
                setTotalThreads(totalCount);
                
                const threadId = searchParams.get('thread_id');
                if (threadId && threads.length > 0) {
                    const selected = threads.find((thread) => thread.thread_id === threadId);
                    if (selected) {
                        setSelectedThread(selected);
                        setVariables(selected?.variables || []);
                        setParams(selected?.params || {});
                    }
                } else if (threads.length > 0) {
                    const lastThread = threads[0];
                    console.log("Selected last thread:", lastThread);
                    
                    if (lastThread) {
                        setSelectedThread(lastThread);
                        setVariables(lastThread.variables || []);
                        setParams(lastThread.params || {});
                        searchParams.set("thread_id", lastThread.thread_id);
                        navigate(`${location.pathname}?${searchParams.toString()}`);
                    }
                }
            }
        } catch (error) {
            console.error("Error fetching threads:", error);
            console.error("Error details:", {
                message: error.message,
                response: error.response?.data,
                status: error.response?.status
            });
        } finally {
            setLoading(false);
        }
    }


    const handleAgentTakeover = async () => {
        setTakeoverLoad(true)
        console.log("============== Selected Account ",selectedAccount);
        console.log("============== User ",session.user);

        
        const response = await axios.patch(`/thread/${selectedAccount.account_id}/${selectedThread.asst_id}/${selectedThread.thread_id}/takeover/${session.user.user.id}`, {}, {
            headers: {
                'Authorization': `Bearer ${session.user.access_token}`
            }
        })
        if (response.status === 200) {
            console.log("Agent Takover Response = ", response);
            setSelectedThread(response.data.response)
            setThreadList((prev) => prev.map((thread) => {
                if (thread.thread_id === response.data.response.thread_id) {
                    return response.data.response
                } else {
                    return thread
                }
            }))
        }
        setTakeoverLoad(false)
    }

    // Initialize WebSocket connection and join room
    useEffect(() => {
        setMsgLoad(false)
        socket.current = io(import.meta.env.VITE_BASE_URL_BACKEND_SERVER, {
            transports: ['websocket'], // Specify the transport method
            withCredentials: true, // Necessary if your server uses credentials
        }); // Replace with your WebSocket server URL

        socket.current.on('new_thread', (thread) => {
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
        
                // Add the new thread to the top of the list
                return [thread, ...prevThreadList];
            });
        })
        // Join room when selectedThread changes
        if (selectedThread?.thread_id) {
            socket.current.emit('join', `thread-${selectedThread.thread_id}`);

        }

        // Listen for incoming messages
        socket.current.on('lead_msg', (message) => {
            console.log("Recieved Lead MEssage ", message);

            setSelectedThread(prev => ({
                ...prev,
                messages: [...prev.messages, message.message]
            }));
            setLoading(false)
        });

        socket.current.on('chat_msg', (message) => {
            console.log("Recieved Lead MEssage ", message);

            setSelectedThread(prev => ({
                ...prev,
                messages: [...prev.messages, message.message]
            }));
            setMsgLoad(false)
        });

        socket.current.on('tool_submit', (msg) => {
            console.log("Tool Submitted ", msg);
            if (msg.tool_name === "calendly_book") {
                const calendly = `
                    <div class="calendly-inline-widget" data-url="${msg.data.book_link}" style="min-width:40px;height:700px;"></div>
                    `
                // setMessageList((prev) => [...prev, { "role": "embed-calendly", "content": calendly }])
                setSelectedThread(prev => ({
                    ...prev,
                    messages: [...prev.messages,{ "role": "embed-calendly", "content": calendly }]
                  }));
                const script = document.createElement("script");
                script.src = "https://assets.calendly.com/assets/external/widget.js";
                script.async = true;
                document.body.appendChild(script);
                script.onload = () => {
                    console.log("Calendly widget loaded");
                };
                // loadCalendlyScript();
            }
        })

        // Clean up on unmount
        return () => {
            socket.current.disconnect(); // Disconnect on unmount
        };
    }, [selectedThread]);

    const handleSendMessage = async () => {
        if (!sendMessage) return;

        const newMsg = {
            "content": sendMessage,
            "role": "agent"
        }
        setSelectedThread(prev => ({
            ...prev,
            messages: [...prev.messages, newMsg]
        }));

        const response = await axios.post(`/thread/${selectedThread.thread_id}/agent/message`, {
            "message": sendMessage
        }, {
            headers: {
                'Authorization': `Bearer ${session.user.access_token}`
            }
        })
        console.log("Message Send ", response);

        // Clear the input field
        setSendMessage("");
        setMsgLoad(true)
    }

    return (<div className="grid grid-cols-1 md:grid-cols-4 gap-4 px-4 py-0  h-[85vh] overflow-y-scroll md:overflow-auto">
        {/* Thread List Section */}
        <div className="col-span-1 bg-white shadow-none rounded-lg p-4 h-[85vh] ">
            <h1 className="font-semibold text-xl text-h1_primary flex flex-row justify-between items-center my-0 py-0">
                Agent Page
            </h1>
            {/* Search Menu */}
            <div>
                <h1 className="font-medium text-lg text-text_primary">Threads :-</h1>
                <form className="ml-auto flex-1 sm:flex-initial">
                    <div className="relative">
                        <Input
                            type="search"
                            placeholder="Search Thread.."
                            className="pl-4 w-full"
                        />
                        <Search className="absolute right-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    </div>
                </form>
            </div>
            {/* Thread List */}
            <div className="py-4 mt-4 w-full gap-2 flex flex-col items-center h-[60%] sm:h-[70%] overflow-y-scroll">
                {
                    loading ? (<div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500"></div>
                    ) : (
                        <>
                            {

                                threadList?.map((thread) => (
                                    <div
                                        key={thread._id}
                                        style={{
                                            backgroundColor: thread._id === selectedThread?._id ? '#E1E8FF' : 'white'
                                        }}
                                        
                                        className="card w-full py-2 px-2 rounded-sm flex flex-row justify-center items-center gap-2 cursor-pointer">
                                        <div className="w-full overflow-hidden" onClick={() => handleSelectThread(thread)}>
                                            <h3 className="text-text_primary font-medium sm:text-xs text-base">{thread.lead_name}</h3>
                                            <span className="text-text_gray font-medium text-sm">{thread.asst_id}</span><br />
                                            <span className="text-text_gray font-medium text-sm">Status : {thread.status}</span>{thread.agent && thread.agent.id !== "NA"?console.log("========== Thread Agent =",thread):''}
                                            <p className="text-text_gray font-medium text-sm">Assigned Agent : {thread.agent?.id === "NA" || thread.agent?.id ? "Not Assigned":thread.agent?.name}</p>
                                            <p className="text-text_gray font-medium text-sm"> {thread.messages.findLast((element) => element)?.content.slice(0, 12)}...</p>
                                        </div>
                                        <Menubar className="bg-transparent border-none shadow-none">
                                            <MenubarMenu>
                                                <MenubarTrigger className="p-0 m-0">
                                                    <EllipsisVertical />
                                                </MenubarTrigger>
                                                <MenubarContent>
                                                    <MenubarItem onClick={()=>addNewBox(thread)}>Float</MenubarItem>
                                                    <MenubarItem onClick={handleDeleteThread}>Delete</MenubarItem>
                                                </MenubarContent>
                                            </MenubarMenu>
                                        </Menubar>
                                        
                                    </div>
                                ))
                            }
                        </>
                    )
                }

            </div>
            {/* Pagination */}
            <div className="flex justify-center w-full items-center gap-4 mt-4">
                <button
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="text-button_primary"
                >
                    Previous
                </button>
                <span>
                    Page {currentPage} of {Math.ceil(totalThreads / threadsPerPage)}
                </span>
                <button
                    onClick={() =>
                        setCurrentPage((prev) =>
                            prev < Math.ceil(totalThreads / threadsPerPage) ? prev + 1 : prev
                        )
                    }
                    disabled={currentPage === Math.ceil(totalThreads / threadsPerPage)}
                    className="text-button_primary"
                >
                    Next
                </button>
            </div>
            {/* <Pagination className="text-button_primary">
                <PaginationContent>
                    <PaginationItem>
                        <PaginationPrevious href="#" />
                    </PaginationItem>
                    <PaginationItem>
                        <PaginationLink href="#">1</PaginationLink>
                    </PaginationItem>
                    <PaginationItem>
                        <PaginationEllipsis />
                    </PaginationItem>
                    <PaginationItem>
                        <PaginationNext href="#" />
                    </PaginationItem>
                </PaginationContent>
            </Pagination> */}


        </div>
        
        {/* Chat Section */}
        <div className="col-span-2 shadow-none rounded-lg p-4 h-[85vh]">
            {
                boxes.find(box => box.id === selectedThread?.thread_id)?<div className="flex justify-center items-center text-xl h-full">
                    This Chat is Floating
                </div>:
            <Card className='h-full '>
                <CardHeader className="text-xl font-semibold flex flex-row justify-between items-center border-b-2 py-1">
                    <span>Client</span>
                    <Menubar className="border-none shadow-none m-0 p-0">
                        <MenubarMenu>
                            <MenubarTrigger>
                                <EllipsisVertical />
                            </MenubarTrigger>
                            <MenubarContent>
                                <MenubarItem onClick={handleCloseThread}>Close Thread</MenubarItem>
                                <MenubarItem onClick={handleDeleteThread}>Delete Thread</MenubarItem>
                            </MenubarContent>
                        </MenubarMenu>
                    </Menubar>
                </CardHeader>
                <CardContent className="h-[62vh] w-full pt-4 flex flex-col gap-4">
                    <ChatMessageList >
                        {
                            selectedThread?.messages?.map((msg, idx) => (
                                <>
                                    {
                                        msg.role === 'system' ? (
                                            <Alert variant="warning" key={`alert-${idx}`} className="">
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertTitle>System</AlertTitle>
                                                <AlertDescription dangerouslySetInnerHTML={{ __html: msg.content }} />
                                                    {/* <Markdown>{autoLinkMd(msg.content)}</Markdown> */}
                                                {/* </AlertDescription> */}
                                            </Alert>) : (msg.role === "embed-calendly" ? <div
                                                key={`embed-${idx}`}
                                                className="embed-container"
                                                dangerouslySetInnerHTML={{ __html: msg.content }}
                                            /> :
                                                <ChatBubble variant={msg.role === 'user' ? 'received' : 'sent'} key={`chat-${idx}`} className={msg.role === 'system' ? 'hidden' : ''}>
                                                    <ChatBubbleAvatar fallback={msg.role === 'assistant' ? 'bot' : msg.role} />
                                                    <ChatBubbleMessage
                                                        variant={msg.role === "user" ? "sent" : "received"}
                                                        className="px-2"
                                                        dangerouslySetInnerHTML={{
                                                          __html: marked.parse(msg.content),
                                                        }}
                                                        tokenCount={msg.total_tokens}
                                                        inputTokens={msg.input_tokens}
                                                        outputTokens={msg.output_tokens}
                                                    />
                                                        {/* <Markdown>{autoLinkMd(msg.content)}</Markdown> */}
                                                    {/* </ChatBubbleMessage> */}
                                                </ChatBubble>
                                        )
                                    }
                                </>
                            ))
                        }
                        <div ref={messagesEndRef} />
                    </ChatMessageList>

                </CardContent>
                <CardFooter className="border-t-2 flex justify-center py-2 px-4">
                    <form onSubmit={(e) => {
                        e.preventDefault(); // Prevent default form submission behavior
                        if (!msgLoad && !(selectedThread?.status === "closed")) {
                            handleSendMessage(); // Call the button's click handler only if not disabled
                        }
                    }} className={selectedThread?.agent?.id === "NA" ? 'hidden' : 'flex justify-center items-center w-full gap-2'}>
                        <Input
                            placeholder="Type your message..."
                            value={sendMessage}
                            onChange={(e) => setSendMessage(e.target.value)}
                            disabled={selectedThread?.status === "closed"}
                        />
                        <Button className="bg-button_primary hover:bg-blue-700 px-2" type="submit" disabled={msgLoad || selectedThread?.status === "closed"} > <SendHorizonal /> </Button>
                    </form>
                    <Button onClick={handleAgentTakeover} className={selectedThread?.agent?.id == "NA" ? ' bg-button_primary hover:bg-blue-700 w-full mx-2' : 'hidden'}
                        disabled={takeoverLoad}
                    >
                        {takeoverLoad ? <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500"></div> : <></>}
                        Takeover Chat</Button>
                </CardFooter>
            </Card>
            }
        </div>

        {/* Variables Section */}
        <div className="col-span-1 bg-white shadow-none  rounded-lg p-4 h-[85vh] overflow-y-scroll">
            <Accordion type="single" collapsible>
                <AccordionItem value="item-2">
                    <AccordionTrigger>Parameters</AccordionTrigger>
                    <AccordionContent>
                        <ul className="list-disc m-4 border-solid border-1 border-[#DFE4EA] p-4">
                            {Object.entries(params || {}).map(([key, value], i) => (
                                <li key={i}>
                                    <span className="font-semibold">{key}:</span> {value || "N/A"}
                                </li>
                            ))}
                        </ul>
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-1">
                    <AccordionTrigger>Variables</AccordionTrigger>
                    <AccordionContent>
                        <ul className="list-disc m-4 border-solid border-1 border-[#DFE4EA]">
                            {variables?.map((variable, i) => (<li key={i}>
                                <span>{variable?.name} :</span> {variable?.value}
                            </li>))}
                        </ul>
                    </AccordionContent>
                </AccordionItem>

            </Accordion>

            {/* <h1 className="font-medium text-lg text-text_primary">Variables :-</h1>
            <ul className="list-disc m-4 border-solid border-1 border-[#DFE4EA]">
                {variables?.map((variable, i) => (<li key={i}>
                    <span>{variable?.name} :</span> {variable?.value}{console.log("variables ", variable)
                    }
                </li>))}
            </ul>

            <h1 className="font-medium text-lg text-text_primary">Parameters :-</h1>
            <ul className="list-disc m-4 border-solid border-1 border-[#DFE4EA] p-4">
                {Object.entries(params).map(([key, value], i) => (
                    <li key={i}>
                        <span className="font-semibold">{key}:</span> {value || "N/A"}
                    </li>
                ))}
            </ul> */}

        </div>
        {boxes.map((box) => (
        <DraggableBox
            key={box.id}
          id={box.id}
          thread={box.thread}
          onClose={closeBox}
        />
      ))}
    </div>)
}
export default AgentPage;