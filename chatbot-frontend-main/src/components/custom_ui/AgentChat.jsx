import { Input } from "@/components/ui/input"
import { EllipsisVertical, SendHorizonal, AlertCircle } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from '@/api/axios'
import Markdown from "react-markdown";
import { autoLinkMd } from "react-markdown-autolink";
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

import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { io } from "socket.io-client";
import { useAuth } from "../../components/AuthProvider";
import { ChatBubble, ChatBubbleAvatar, ChatBubbleMessage } from '@/components/ui/chat/chat-bubble'
import { ChatMessageList } from '@/components/ui/chat/chat-message-list'


const AgentChat = ({ thread,onNewMessage,isExpanded,setBoxThread }) => {
  const [selectedThread,setSelectedThread] = useState(thread)
  const session = useAuth()
  const { accounts, selectedAccount } = useAuth();
  const [prevAccountId, setPrevAccountId] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();
  const messagesEndRef = useRef(null);
  const searchParams = new URLSearchParams(location.search);
  const socket = useRef(null);

  const [sendMessage, setSendMessage] = useState("");
  const [msgLoad, setMsgLoad] = useState(false);
  const [takeoverLoad, setTakeoverLoad] = useState(false);
  const [closingThread, setClosingThread] = useState(false);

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
        setBoxThread(prev => ({ ...prev, status: 'closed' }));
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

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if(isExpanded){
      scrollToBottom();
    }
  }, [selectedThread.messages,isExpanded]);

  useEffect(() => {
    if (selectedAccount && selectedAccount.account_id !== prevAccountId) {
      //remove the boxes
    }
  }, [selectedAccount]);

  const handleAgentTakeover = async () => {
    setTakeoverLoad(true)
    const response = await axios.patch(`/thread/${selectedAccount.account_id}/${selectedThread.asst_id}/${selectedThread.thread_id}/takeover/${session.user.user.id}`, {}, {
      headers: {
        'Authorization': `Bearer ${session.user.access_token}`
      }
    })
    if (response.status === 200) {
      console.log("Agent Takover Response = ", response);
      setSelectedThread(response.data.response)
      setBoxThread(response.data.response)
    }
    setTakeoverLoad(false)
  }

  useEffect(() => {
    setMsgLoad(false)
    socket.current = io(import.meta.env.VITE_BASE_URL_BACKEND_SERVER, {
      transports: ['websocket'], // Specify the transport method
      withCredentials: true, // Necessary if your server uses credentials
    }); // Replace with your WebSocket server URL

    //socket.current.on('new_thread', (thread) => setThreadList((prev) => [thread, ...prev]))
    // Join room when selectedThread changes
    if (selectedThread.thread_id) {
      socket.current.emit('join', `thread-${selectedThread.thread_id}`);

    }

    // Listen for incoming messages
    socket.current.on('lead_msg', (message) => {
      console.log("Recieved Lead MEssage ", message);

      setSelectedThread(prev => ({
        ...prev,
        messages: [...prev.messages, message.message]
      }));
      setBoxThread(prev => ({
        ...prev,
        messages: [...prev.messages, message.message]
      }));
      if (onNewMessage) {
        console.log("Increase Counter");
        onNewMessage();
      }
      // setLoading(false)
    });

    socket.current.on('chat_msg', (message) => {
      console.log("Recieved Lead MEssage ", message);

      setSelectedThread(prev => ({
        ...prev,
        messages: [...prev.messages, message.message]
      }));
      setBoxThread(prev => ({
        ...prev,
        messages: [...prev.messages, message.message]
      }));
      if (onNewMessage) {
        console.log("Increase Counter");
        onNewMessage();
      }
      setMsgLoad(false)
    });

    socket.current.on('tool_submit', (msg) => {
      console.log("Tool Submitted ", msg);
      if (msg.tool_name === "calendly") {
        const calendly = `
              <div class="calendly-inline-widget" data-url="${msg.data.book_link}" style="min-width:40px;height:700px;"></div>
              `
        //setSelectedThread((prev) => [...prev, { "role": "embed-calendly", "content": calendly }])
        setSelectedThread(prev => ({
          ...prev,
          messages: [...prev.messages,{ "role": "embed-calendly", "content": calendly }]
        }));
        setBoxThread(prev => ({
          ...prev,
          messages: [...prev.messages,{ "role": "embed-calendly", "content": calendly }]
        }));
        if (onNewMessage) {
        console.log("Increase Counter");
          onNewMessage();
        }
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
  }, [onNewMessage]);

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
    setBoxThread(prev => ({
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

  return (
    <div className={`col-span-2 shadow-none rounded-lg p-4 h-[70vh] ${isExpanded?'':'hidden'}`}>
      <div className="h-fit">
      <Card className='h-full'>
        <CardHeader className="text-xl font-semibold flex flex-row justify-between items-center border-b-2 py-1">
          <span>Client</span>
          <Menubar className="border-none shadow-none m-0 p-0">
            <MenubarMenu>
              <MenubarTrigger>
                <EllipsisVertical />
              </MenubarTrigger>
              <MenubarContent>
                <MenubarItem onClick={handleCloseThread}>Close Thread</MenubarItem>
              </MenubarContent>
            </MenubarMenu>
          </Menubar>
        </CardHeader>
        <CardContent className="w-full py-1 px-0 flex flex-col h-80">
          <ChatMessageList >
            {
              selectedThread.messages?.map((msg, idx) => (
                <>
                  {
                    msg.role === 'system' ? (
                      <Alert variant="warning" key={idx} className="">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>System</AlertTitle>
                        <AlertDescription>
                          <Markdown>{autoLinkMd(msg.content)}</Markdown>
                        </AlertDescription>
                      </Alert>) : (msg.role === "embed-calendly" ? <div
                        key={idx}
                        className="embed-container"
                        dangerouslySetInnerHTML={{ __html: msg.content }}
                      /> :
                        <ChatBubble variant={msg.role === 'user' ? 'received' : 'sent'} key={idx} className={msg.role === 'system' ? 'hidden' : ''}>
                          <ChatBubbleAvatar fallback={msg.role === 'assistant' ? 'bot' : msg.role} />
                          <ChatBubbleMessage 
                            variant={msg.role === 'user' ? 'received' : 'sent'} 
                            className="py-1 px-2"
                            dangerouslySetInnerHTML={{ __html: msg.content }}
                            tokenCount={msg.total_tokens}
                          />
                        </ChatBubble>
                    )
                  }
                </>
              ))
            }
            {/* {msgLoad ? (
              <ChatBubble variant='received' >
                <ChatBubbleAvatar fallback={selectedThread.status === 'agent_takeover' ? 'agent' : 'bot'} />
                <ChatBubbleMessage isLoading />
              </ChatBubble>
            ) : (<></>)} */}

          <div ref={messagesEndRef} />
          </ChatMessageList>
        </CardContent>
        <CardFooter className="border-t-2 flex justify-center items-center p-2 ">
          <form onSubmit={(e) => {
            e.preventDefault(); // Prevent default form submission behavior
            if (!msgLoad && !(selectedThread.status === "closed")) {
              handleSendMessage(); // Call the button's click handler only if not disabled
            }
          }} className={selectedThread.agent?.id === "NA" ? 'hidden' : 'flex justify-center items-center w-full gap-2'}>
            <Input
              placeholder="Type your message..."
              value={sendMessage}
              onChange={(e) => setSendMessage(e.target.value)}
              disabled={selectedThread.status === "closed"}
            />
            <Button className="bg-button_primary hover:bg-blue-700 px-2" type="submit" disabled={msgLoad || selectedThread.status === "closed"} > <SendHorizonal /> </Button>
          </form>
          <Button onClick={handleAgentTakeover} className={selectedThread.agent?.id == "NA" ? ' bg-button_primary hover:bg-blue-700 w-full mx-2' : 'hidden'}
            disabled={takeoverLoad}
          >
            {takeoverLoad ? <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500"></div> : <></>}
            Takeover Chat</Button>
        </CardFooter>
      </Card>
      </div>
    </div>
  )
}

export default AgentChat