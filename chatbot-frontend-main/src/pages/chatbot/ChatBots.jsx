import { Input } from "@/components/ui/input"
import { Search, EllipsisVertical, Trash2, Plus, SendHorizonal, LoaderPinwheel, AlertCircle ,X, XIcon} from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    CardFooter
} from "@/components/ui/card"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
    DialogClose
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Menubar,
    MenubarContent,
    MenubarItem,
    MenubarMenu,
    MenubarSeparator,
    MenubarShortcut,
    MenubarTrigger,
} from "@/components/ui/menubar"
import { useToast } from "@/hooks/use-toast";
import { handleAction } from '@/components/actionHandlers';
import Markdown from "react-markdown";
import ReactMarkdown from "react-markdown";
//import { autoLinkMd } from "react-markdown-autolink";
import rehypeRaw from 'rehype-raw';
import { autoLinkMd } from "../../utils/autoLinker";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Textarea } from "@/components/ui/textarea"

import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import CreateChatbotModal from "@/modal/CreateChatbot";
import axios from "@/api/axios";
import { io } from "socket.io-client";
import { useAuth } from "../../components/AuthProvider";
import { ChatBubble, ChatBubbleAvatar, ChatBubbleMessage } from '@/components/ui/chat/chat-bubble'
import { ChatMessageList } from '@/components/ui/chat/chat-message-list'
import UploadFile from "../../components/custom_ui/UploadFile";
import { Cross2Icon } from "@radix-ui/react-icons";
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
  } from "@/components/ui/drawer"

  


const ChatBots = () => {
    const { toast } = useToast();
    const session = useAuth()
    const { accounts, selectedAccount } = useAuth();


    //action states
    const [showActionButton, setShowActionButton] = useState(false);
    //const [actionButtonProps, setActionButtonProps] = useState({});
    const [actionButtons, setActionButtons] = useState([]);
    const [actionButtonsBuffer, setActionButtonsBuffer] = useState([]);

    const [actions, setActions] = useState([]);
      const [drawerOpen, setDrawerOpen] = useState(false);
    // Fetch actions from the API
    const fetchActions = async (asst_id) => {
      try {
        const response = await axios.get(`/actions/find-by-asst/${asst_id}`);
        const data = response.data;
        console.log("actions ", data);
        setActions(data);
      } catch (error) {
        console.error('Error fetching actions:', error);
      }
    };
    const handleDelete = async (id) => {
        
        // Optionally, you can also call an API to delete the action from the server
        const response = await axios.delete(`/actions/delete-action/${id}`);
        if (response.status === 200) {
            toast({ variant: "destructive", title: "Deleted Successfully" });
            console.log('Action deleted successfully:', response);
            // Filter out the action with the given id
            const updatedActions = actions.filter(action => action._id !== id);
            setActions(updatedActions);
        }
    };
    const actionSendMessage = (message) => {
        handleSendMessage(message);
    }
    


    console.log("current session ", session);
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
        { name: '', function_type: '', description: '', fields: {}, url: '', variables: [{ variableName: '', variableDescription: '' }] }
    ]);
    const [firstMessage, setFirstMessage] = useState("");
    const [suggestions, setSuggestions] = useState([{ suggestion: '' }]);
    const [chatbotName, setChatbotName] = useState('');
    const [chatbotDesc, setChatbotDesc] = useState('');
    const [chatbotModel, setChatbotModel] = useState('');

    const [saveLoad, setSaveLoad] = useState(false)


    //chat prev states
    const [startPrev, setStartPrev] = useState(false);
    const [thread, setThread] = useState(searchParams.get("thread_id"));

    const [messageList, setMessageList] = useState([]);
    const [sendMessage, setSendMessage] = useState("");
    const [msgLoad, setMsgLoad] = useState(false);
    const [prevLoad, setPrevLoad] = useState(false);
    const [threadStatus,setThreadStatus] = useState(null);
    
    
    
    const [modelList, setModelList] = useState([{ "id": "gpt-4o" }, { "id": "gpt-4o-mini" }, { "id": "gpt-4-turbo" }, { "id": "gpt-4" }, { "id": "gpt-3.5-turbo" }, { "id": "gpt-4o-mini-2024-07-18" }, { "id": "gpt-4o-2024-08-06" }]);
    
    const [cannedMessages, setCannedMessages] = useState([]);
    const [showCannedMessages, setShowCannedMessages] = useState(false);
    const [selectedCannedMessageIndex, setSelectedCannedMessageIndex] = useState(-1);
    const [filteredCannedMessages, setFilteredCannedMessages] = useState([]);
    const fetchCannedMessages = async () => {
        if (!selectedAccount?.account_id) {
            return;
        }
    
        try {
            const response = await axios.get(`/canned-messages/${selectedAccount.account_id}`, {
                headers: {
                    'Authorization': `Bearer ${session.user.access_token}`
                }
            });
            setCannedMessages(response.data);
        } catch (error) {
            console.error("Error fetching canned messages:", error);
        }
    };


    //form related functions

    const functionTypesConfig = {
        custom: {
            label: "Custom",
            fields: [
                { name: "url", label: "Server URL", placeholder: "Enter Server URL" },
            ],
        },
        calendly: {
            label: "Calendly",
            fields: [
                { name: "book_url", label: "Booking Page", placeholder: "Booking Page URL" },
            ],
        },
        spinwheel: {
            label: "SpeenWheel",
            fields: [],
        }
    };
    // Handles changes for dynamic fields in the `fields` object
    const handleDynamicFieldChange = (funcIndex, fieldName, value) => {
        setFunctions((prevFunctions) => {
            const updatedFunctions = [...prevFunctions];
            const updatedFields = { ...updatedFunctions[funcIndex].fields, [fieldName]: value };
            updatedFunctions[funcIndex].fields = updatedFields;
            return updatedFunctions;
        });
    };
    const dynamicFields = (func, type, index) => {
        const dynamicField = functionTypesConfig[type]?.fields.map((field) => (
            <div key={field.name} className="space-y-2">
                <h3 className="text-base font-medium">{field.label}</h3>
                <Input
                    placeholder={field.placeholder}
                    value={func.fields? (func.fields[field.name] || "") : ""}
                    onChange={(e) => {
                        if (field.name) {
                            handleDynamicFieldChange(index, field.name, e.target.value)
                        }
                    }}
                />
            </div>
        ))
        //console.log("dynamic fiels ",dynamicField)
        return dynamicField
    }
    const handleAddFunction = () => {
        setFunctions([...functions, { name: '', function_type: '', description: '', url: '', fields: {}, variables: [{ variableName: '', variableDescription: '' }] }]);
    };

    const handleRemoveFunction = (index) => {
        setFunctions(functions.filter((_, i) => i !== index));
    };

    const handleChange = (index, field, value) => {
        const updatedFunctions = functions?.map((func, i) =>
            i === index ? { ...func, [field]: value, fields: field === "function_type" ? {} : func.fields } : func
        );
        setFunctions(updatedFunctions);
    };
    const handleFieldChange = (index, fieldId, value) => {
        const updatedFunctions = functions.map((func, i) => {
            if (i === index) {
                return {
                    ...func,
                    fields: { ...func.fields, [fieldId]: value },
                };
            }
            return func;
        });
        setFunctions(updatedFunctions);
    };

    const handleVariableChange = (funcIndex, varIndex, field, value) => {
        const updatedFunctions = functions?.map((func, i) => {
            if (i === funcIndex) {
                const updatedVariables = func.variables.map((variable, vi) =>
                    vi === varIndex ? { ...variable, [field]: value } : variable
                );
                return { ...func, variables: updatedVariables };
            }
            return func;
        });
        setFunctions(updatedFunctions);
    };

    const handleAddVariable = (index) => {
        const updatedFunctions = functions.map((func, i) =>
            i === index ? { ...func, variables: [...func.variables, { variableName: '', variableDescription: '' }] } : func
        );
        setFunctions(updatedFunctions);
    };

    const handleRemoveVariable = (funcIndex, varIndex) => {
        const updatedFunctions = functions.map((func, i) => {
            if (i === funcIndex) {
                const updatedVariables = func.variables.filter((_, vi) => vi !== varIndex);
                return { ...func, variables: updatedVariables };
            }
            return func;
        });
        setFunctions(updatedFunctions);
    };

    const handleAddSuggestion = () => {
        setSuggestions([...suggestions, { suggestion: '' }]);
    };

    const handleRemoveSuggestion = (index) => {
        setSuggestions(suggestions.filter((_, i) => i !== index));
    };

    const handleSuggestionChange = (index, value) => {
        const updatedSuggestions = suggestions.map((suggestion, i) =>
            i === index ? { ...suggestion, suggestion: value } : suggestion
        );
        setSuggestions(updatedSuggestions);
    };

    const handleSave = async () => {
        setSaveLoad(true)
        const payload = {
            asst_id: selectedChatbot.asst_id,
            name: chatbotName,
            description: chatbotDesc,
            botModel: chatbotModel,
            functions,
            firstMessage,
            suggestions,
            account: selectedChatbot.account
        }
        //console.log("payload ", payload);
        // const { data } = await supabase.auth.getSession();
        // console.log(data);

        try {
            const response = await axios.patch(`/bot/${selectedChatbot.asst_id}`,
                payload,
                {
                    headers: {
                        'Authorization': `Bearer ${session.user.access_token}`
                    }
                });
            if (response.status === 200) {
                //console.log("response ", response)
                // update newchatbot details in chatbotList state . find that chatbot with asst_id
                setChatbotList((prevList) => prevList.map(chatbot => chatbot.asst_id === selectedChatbot.asst_id ? {
                    asst_id: selectedChatbot.asst_id,
                    name: chatbotName,
                    description: chatbotDesc,
                    model: chatbotModel,
                    functions,
                    firstMessage,
                    suggestions,
                    account: selectedChatbot.account,
                    _id: selectedChatbot._id
                } : chatbot))
            } else {
                console.error(response);
                //fetchChatbots()
            }
        } catch (error) {
            console.error(error);
        }
        setSaveLoad(false)
    }

    //chatbot related functions
    // useEffect(() => {
    //     fetchChatbots()
    // }, [])


    //Global state changes: account change
    // Fetch chatbots when selected account changes
    useEffect(() => {
        if (selectedAccount && selectedAccount.account_id !== prevAccountId) {
            setPrevAccountId(selectedAccount.account_id);
            searchParams.set('account', selectedAccount.account_id);
            searchParams.delete('asst_id')
            navigate(`${location.pathname}?${searchParams.toString()}`, { replace: true });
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
        setFunctions([{ name: '', description: '', url: '', variables: [{ variableName: '', variableDescription: '' }] }]);
        setFirstMessage("");
        setSuggestions([{ suggestion: '' }]);
        setChatbotName('');
        setChatbotDesc('');
        setChatbotModel('');
        setStartPrev(false);
        setThread(null);
        setMessageList([]);
        setSendMessage("");
    };

    const fetchChatbots = async () => {
        setLoading(true);
        try {
            // /ai-services/openai/assistants
            const response = await axios.get(`/ai-services/openai/assistants/${session.selectedAccount.account_id}`, {
                headers: {
                    'Authorization': `Bearer ${session.user.access_token}`
                }
            });
            if (response.status === 200) {
                if (response.data.length > 0) setIsEmpty(false)
                if (response.data.length === 0) setIsEmpty(true)
                setChatbotList(response.data.reverse());
                //console.log("chatbots res ", response);
                const asstId = searchParams.get('asst_id');
                if (asstId) {
                    setSelectedChatbot(response.data.find(chatbot => chatbot.asst_id === asstId));
                } else {
                    setSelectedChatbot(response.data[0])
                }
            }
        } catch (error) {
            console.error("Error fetching chatbots:", error);
        } finally {
            setLoading(false);
        }
    }
    const handleSelectChatbot = (chatbot) => {
        setSelectedChatbot(chatbot)
        //fetchActions(chatbot.asst_id);
        //console.log("chatbot ", chatbot);
        searchParams.set('asst_id', chatbot.asst_id);
        searchParams.delete('thread_id')
        setMessageList([])
        setStartPrev(false)
        navigate(`${location.pathname}?${searchParams.toString()}`);
        //navigate(`/chatbot?asst_id=${chatbot.asst_id}`);
    }
    const handleDeleteChatbot = async (asst_id) => {
        // Confirm deletion
        const confirmDelete = window.confirm("Are you sure you want to delete this chatbot? This action cannot be undone.");

        if (!confirmDelete) {
            return; // Exit if user cancels
        }
        try {
            const response = await axios.delete(`/bot/${asst_id}`, {
                headers: {
                    'Authorization': `Bearer ${session.user.access_token}`
                }
            });
            if (response.status === 200) {
                //if (response.data.length > 0) setIsEmpty(false)
                if (chatbotList.length === 1) {
                    setIsEmpty(true)
                    resetState()
                }
                setChatbotList(prev => [...prev.filter((e) => e.asst_id !== asst_id)])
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
    }
    useEffect(()=>{
        if(chatbotList.length > 0){
            setSelectedChatbot(chatbotList[0])
        }
    },[chatbotList])
    useEffect(() => {
        // Only update if selectedChatbot has been set (i.e., it isn't an empty object)
        if (selectedChatbot && Object.keys(selectedChatbot).length > 0) {
            setChatbotName(selectedChatbot.name || '')
            setChatbotDesc(selectedChatbot.description || '')
            setChatbotModel(selectedChatbot.botModel || '')
            setFunctions(selectedChatbot.functions || []);
            setFirstMessage(selectedChatbot.firstMessage || '');
            setSuggestions(selectedChatbot.suggestions || []);
            fetchActions(selectedChatbot.asst_id);
            //console.log("selected chatbot ", selectedChatbot);
            searchParams.set('asst_id', selectedChatbot.asst_id);
            navigate(`${location.pathname}?${searchParams.toString()}`);
            //navigate(`/chatbot?asst_id=${selectedChatbot.asst_id}`)

        }
    }, [selectedChatbot]);

    //chat preview related functions
    // Adjust handleStartPrev to set `startPrev` only after thread is created and URL updated
    const handleStartPrev = async () => {
        setPrevLoad(true)
        try {
            const response = await axios.post("/thread/run", {
                "account": session.selectedAccount.account_id,
                "agent": { "id": "NA" },
                "asst_id": selectedChatbot.asst_id,
                "status": "created",
                "params": {},
                "isPreview":true
            }, {
                headers: {
                    'Authorization': `Bearer ${session.user.access_token}`
                }
            });
            // console.log("Thread Created Res ",);
            //console.log("Thread Created Res ", response);
            setMessageList(response.data.messages)
            const newThreadId = response.data.thread_id;
            //setMessageList()
            setThread(newThreadId);
            setStartPrev(true);  // Set `startPrev` only after thread creation
            searchParams.set('thread_id', newThreadId);
            navigate(`${location.pathname}?${searchParams.toString()}`);
        } catch (error) {
            console.error("Error creating thread:", error);
        } finally {
            setPrevLoad(false)
        }

    };

    const handleSendMessageChange = (e) => {
        const value = e.target.value;
        setSendMessage(value);
        //console.log("message ", value);
        //console.log("message start with # ", value.startsWith('#'));
        
        // Show canned messages when '#' is typed
        if (value === '#' || value.startsWith('#')) {
            //console.log("canned message",cannedMessages);
            
            const triggerText = value.slice(1).toLowerCase();
            const filteredMessages = cannedMessages.filter(msg =>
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
                case 'ArrowDown':
                    e.preventDefault();
                    setSelectedCannedMessageIndex(prev => 
                        (prev < filteredCannedMessages.length - 1) ? prev + 1 : 0
                    );
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    setSelectedCannedMessageIndex(prev => 
                        (prev > 0) ? prev - 1 : filteredCannedMessages.length - 1
                    );
                    break;
                case 'Enter':
                    if (selectedCannedMessageIndex !== -1) {
                        e.preventDefault();
                        insertCannedMessage(filteredCannedMessages[selectedCannedMessageIndex].message);
                    }
                    break;
                case 'Escape':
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
        const thread_id = searchParams.get('thread_id');
        if (thread_id && !messageList.length) {
            setThread(thread_id);
            fetchThread(thread_id);
            setStartPrev(true);
        }
    }, [location.search]);

    useEffect(() => {
        scrollToBottom();
    }, [])

    // Refactored fetchThread function to ensure `startPrev` is set after fetching
    const fetchThread = async (thread_id) => {
        try {
            const response = await axios.get(`/thread/${thread_id}`, {
                headers: {
                    'Authorization': `Bearer ${session.user.access_token}`
                }
            });
            setMessageList(response.data.messages);
            setStartPrev(true); // Confirm `startPrev` after messages are loaded
        } catch (error) {
            console.error("Error fetching thread:", error);
        }
    };
    const handleSendMessage = async (msg) => {
        let trimmedMessage;
        if(msg){
            trimmedMessage = msg.trim();
        }else{
            trimmedMessage = sendMessage.trim();
        }

        if (!trimmedMessage) {
            // Optionally, you can show a toast or console log
            toast({
                variant: "destructive",
                title: "Not Allowed",
                description: "Cannot send empty message"
            });
            //console.log("Cannot send empty message");
            return;
        }

        //add response to message list
        //call send message
        setMessageList((prev) => [...prev, { 'content': trimmedMessage, 'role': 'user' }])
        const newMsg = trimmedMessage;
        setSendMessage('')
        setMsgLoad(true)
        try {
            const response = await axios.post(`/thread/${thread}/message`, {
                'message': newMsg
            }, {
                headers: {
                    'Authorization': `Bearer ${session.user.access_token}`
                }
            })
            if (response.data.response) {
                setMessageList((prev) => [...prev, { 'content': response.data.response, 'role': 'assistant' }])
                //setMsgLoad(false);
            }
            if(response.data.status === "agent_takeover"){
                console.log(`Status ${response.data.status}`);
            }
            //console.log("send message ",sendMessage);
            console.log("response generated ", response);
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: `${error.message}`
            });
        }
        setMsgLoad(false);
    }

    //chat preview scroll to end functiona
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();  // Scrolls to bottom when new message is added
    }, [messageList]);

    const loadCalendlyScript = () => {
        if (!document.querySelector('script[src="https://assets.calendly.com/assets/external/widget.js"]')) {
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
        if (!document.querySelector('script[src="https://assets.calendly.com/assets/external/widget.js"]')) {
            const script = document.createElement("script");
            script.src = "https://assets.calendly.com/assets/external/widget.js";
            script.async = true;
            document.head.appendChild(script);
        }
    
        // Cleanup function
        return () => {
            const script = document.querySelector('script[src="https://assets.calendly.com/assets/external/widget.js"]');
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
                setMessageList((prev) => [...prev, { "role": "embed-calendly", "content": calendly }]);
        
                // Load Calendly script if not already loaded
                if (!document.getElementById('calendly-script')) {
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
                                utm: {}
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
                            utm: {}
                        });
                    }
                }
            }
        };
        socket.current = io(import.meta.env.VITE_BASE_URL_BACKEND_SERVER, {
            transports: ['websocket'], // Specify the transport method
            withCredentials: true, // Necessary if your server uses credentials
        }); // Replace with your WebSocket server URL

        // Join room when selectedThread changes
        if (thread) {
            socket.current.emit('join', `thread-${thread}`);
        }

        // Listen for incoming messages
        socket.current.on('agent_msg', (message) => {
            console.log("Recieved Agent Message ", message);
            setMessageList(prev => [...prev, message.message]);
        });
        socket.current.on('system_msg', (message) => {
            console.log("Recieved system MEssage ", message);
            setMessageList(prev => [...prev, message.message]);
        });
        socket.current.on('tool_submit', handleToolSubmit);
        socket.current.on('action', (message) => {
            console.log("Recieved Action MEssage ", message,message.msg.label);
            //show action button on top of message input field
            if(message.action_type === "insert-message"){
                setShowActionButton(true);
                if(msgLoadRef.current){
                    console.log("Inserting Buffer message:", message.msg.msg);
                    setActionButtonsBuffer(prev => [...prev, { label: message.msg.label , message: message.msg.msg, type:"insert-message" }]);
                }else{
                    console.log("Inserting message:", message.msg.msg);
                    setActionButtons((prev)=>[...prev, { label: message.msg.label , message: message.msg.msg,type:"insert-message" }]); 
                }
            }else if(message.action_type === "send-message"){
                setShowActionButton(true);
                if(msgLoadRef.current){
                    console.log("Inserting Buffer message:", message.msg.msg);
                    setActionButtonsBuffer(prev => [...prev, { label: message.msg.label , message: message.msg.msg, type:"send-message" }]);
                }else{
                    console.log("Inserting message:", message.msg.msg);
                    setActionButtons((prev)=>[...prev, { label: message.msg.label , message: message.msg.msg ,type:"send-message" }]);
                }
            }

            // handleAction(message);
        })
        // Clean up on unmount
        return () => {
            socket.current.disconnect(); // Disconnect on unmount
        };
    }, [thread]);

    // Function to generate and copy embed code
    const handleGenerateEmbedCode = () => {
        if (!selectedChatbot) return;
        const url = `${window.location.origin}/embed/${selectedAccount?.account_id}/${selectedChatbot?.asst_id}/`
        const jsScript = `
        <script>
            (function (d, t) {
    var g = document.createElement(t),
      s = d.getElementsByTagName(t)[0];
    g.src =
      "https://cdn.jsdelivr.net/gh/Dacoid-dd/client-sdk-html-script-tag@latest/dist/assets/index.js?v=2.0.15";
    g.defer = true;
    g.async = true;
    s.parentNode.insertBefore(g, s);
    
    g.onload = function () {
      window.dacoidSDK.init({
        account_id:'${selectedAccount?.account_id}',
        asst_id:'${selectedChatbot?.asst_id}' //use params:{} to add custom variables
      });
    };
  })(document, "script");
        </script>`

        navigator.clipboard.writeText(jsScript).then(() => {
            toast({
              title: "Copied!", // Changed title to reflect success
              description: "Embed code copied to clipboard!",
            });
        }).catch((error) => {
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
    }

    //action functions and useeffect
    const msgLoadRef = useRef(false);

    useEffect(() => {
        msgLoadRef.current = msgLoad;
    }, [msgLoad]); // Keep the ref updated with the latest state

    useEffect(() => {
        if (!msgLoad && actionButtonsBuffer.length > 0) {
            console.log("Action Buttons Buffer ", actionButtonsBuffer);
            setActionButtons((prev) => [
                ...prev,
                ...actionButtonsBuffer
            ]);
            setActionButtonsBuffer([]);
        }
    }, [msgLoad]);
    

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 px-4 py-0 h-[85vh] overflow-y-scroll md:overflow-auto">
            {/* ChatBot List Section */}
            <div className="col-span-1 bg-white shadow-none rounded-lg px-4 py-0 h-[85vh] ">
                <h1 className="font-semibold text-xl text-h1_primary flex flex-row justify-between items-center">
                    ChatBot
                    <Dialog open={isDialogOpen} >
                        <DialogTrigger asChild>
                            <Button className="bg-button_primary hover:bg-blue-700 gap-2" onClick={() => setIsDialogOpen(true)}><Plus /> New</Button>
                        </DialogTrigger>
                        <DialogContent className="h-5/6 overflow-y-scroll" setIsDialogOpen={setIsDialogOpen}>
                            <DialogHeader>
                                <DialogTitle>
                                    Create ChatBot
                                </DialogTitle>
                                <DialogClose>
                                    <Cross2Icon className="absolute h-4 w-4" onClick={()=>setIsDialogOpen(false)} /> 
                                </DialogClose>
                                
                            </DialogHeader>
                            <CreateChatbotModal fetchChatbots={fetchChatbots} DialogClose={DialogClose} setIsDialogOpen={setIsDialogOpen} />
                            <DialogFooter className="sm:justify-start">
                                <DialogClose className="absolute right-4 top-4 h-4 w-4" asChild>
                                    <Button type="button" variant="secondary">
                                        Close
                                    </Button>
                                </DialogClose>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </h1>
                <br />
                {/* Search Menu */}
                <div className="">
                    <h1 className="font-medium text-lg text-text_primary">Chat Bots :-</h1>
                    <form className="ml-auto flex-1 sm:flex-initial">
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
                {/* Chat Bot List */}
                <div className="py-4 mt-2 w-full gap-2 flex flex-col items-center overflow-y-scroll h-[75%]">
                    {
                        loading ? (<div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500"></div>
                        ) : (
                            <>
                                {
                                    chatbotList?.map((chatbot,idx) => (
                                        <div
                                            key={chatbot._id}
                                            style={{
                                                backgroundColor: chatbot._id === selectedChatbot?._id ? '#E1E8FF' : 'white'
                                            }}
                                            className="card w-full py-2 rounded-sm flex flex-row justify-center items-center gap-2 cursor-pointer">

                                            <div className="" onClick={() => handleSelectChatbot(chatbot)}>
                                                <h3 className="text-text_primary font-medium text-base">{chatbot.name}</h3>
                                                <span className="text-text_gray font-medium text-sm">{chatbot._id}</span>
                                                <p className="text-text_gray font-medium text-sm">{chatbot.description.slice(0, 25)}...</p>
                                            </div>
                                            <Menubar className="border-none shadow-none m-0 p-0 bg-transparent">
                                                <MenubarMenu>
                                                    <MenubarTrigger>
                                                        <EllipsisVertical />
                                                    </MenubarTrigger>
                                                    <MenubarContent>
                                                        <MenubarItem onClick={() => handleDeleteChatbot(chatbot.asst_id)}>Delete</MenubarItem>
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
            </div>

            {/* ChatBot Edit Section */}
            <div className="col-span-2 bg-white shadow-none rounded-lg px-4 py-0 h-[85vh] overflow-y-scroll ">
                <Card className={isEmpty ? "hidden" : ""}>
                    <CardHeader className="text-xl font-semibold flex flex-row justify-between items-center">
                        <span>
                        Edit ChatBot  
                        </span>
                        <div>
                        <Button onClick={() => setIsActionsDialogOpen(true)} className="ml-2">Create Actions</Button>
                        <ActionsDialog isOpen={isActionsDialogOpen} onClose={() => setIsActionsDialogOpen(false)} asst_id={selectedChatbot?.asst_id} toast={toast} fetchActions={fetchActions}/>
                        </div>
                        <div>
                            <Drawer direction="right">
                                <DrawerTrigger asChild>
                                    <Button className="ml-2">Current Actions</Button>
                                </DrawerTrigger>
                                <DrawerContent className="">
                                    <DrawerHeader className="bg-gray-100 p-4 border-b border-gray-300">
                                        <DrawerTitle className="text-xl font-bold">Actions</DrawerTitle>
                                    </DrawerHeader>
                                    <div className="p-4 overflow-y-auto max-h-[70vh]">
                                        {actions.map(action => (
                                            <div key={action._id} className="p-4 border-b border-gray-200 flex justify-between items-center">
                                                <div>
                                                    <h3 className="text-lg font-semibold text-blue-600">{action.label || action.action_type}</h3>
                                                    <p className="text-sm text-gray-500 italic">{action.trigger}</p>
                                                    <ul className="mt-2 space-y-1">
                                                        {action.fields.map((field, idx) => (
                                                            <li key={idx} className="text-gray-700">
                                                                <strong>{field.name}:</strong> {field.value}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                                <button
                                                    onClick={() => handleDelete(action._id)}
                                                    className="ml-4 text-red-600 hover:text-red-800"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                    <DrawerFooter className="p-4 border-t border-gray-300">
                                        <DrawerClose asChild>
                                            <Button variant="outline">Cancel</Button>
                                        </DrawerClose>
                                    </DrawerFooter>
                                </DrawerContent>
                            </Drawer>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold">Name</h3>
                            <Input placeholder="Bot Name" className="w-full" value={chatbotName || ''} onChange={(e) => setChatbotName(e.target.value)} />
                            <h3 className="text-lg font-semibold">Description</h3>
                            <Textarea placeholder="Bot Description" className="w-full" value={chatbotDesc || ''} onChange={(e) => setChatbotDesc(e.target.value)} />
                            <h3 className="text-lg font-semibold">Model</h3>
                            <Select placeholder="Model" className="w-full" value={chatbotModel || ''} onValueChange={(e) => setChatbotModel(e)}>
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select Model" />
                                </SelectTrigger>
                                <SelectContent>
                                    {modelList.map((model, i) => (
                                        <SelectItem key={i} value={model.id}>{model.id}</SelectItem>
                                    )
                                    )}
                                </SelectContent>
                            </Select>
                            {/* <h3 className="text-lg font-semibold">First Message</h3>
                            <Textarea
                                placeholder="First Message"
                                onChange={(e) => setFirstMessage(e.target.value)}
                                className="w-full"
                                value={firstMessage || ''}
                            /> */}

                            {/* Suggestions Section */}
                            {/* <div className="space-y-2">
                                <h3 className="text-lg font-semibold">Suggestions</h3>
                                {suggestions?.map((suggestion, index) => (
                                    <div key={index} className="flex items-center space-x-2">
                                        <Input
                                            placeholder="Suggestion"
                                            value={suggestion.suggestion || ''}
                                            onChange={(e) => handleSuggestionChange(index, e.target.value)}
                                            className="w-full"
                                        />
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleRemoveSuggestion(index)}
                                            className="text-red-500"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ))}
                                <Button
                                    variant="outline"
                                    onClick={handleAddSuggestion}
                                    className="w-full flex items-center justify-center mt-2"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Suggestion
                                </Button>
                            </div> */}
                            <h3 className="text-lg font-semibold">Functions</h3>

                            {functions?.map((func, funcIndex) => (
                                <div key={funcIndex} className="border p-4 rounded-md space-y-2">
                                    {/* Function Type Select Menu */}
                                    <h3 className="text-base font-medium">Function Type</h3>
                                    <Select
                                        placeholder="Select Function Type"
                                        className="w-full"
                                        value={func.function_type || ''} // Assuming `type` is added in the function object
                                        onValueChange={(value) => handleChange(funcIndex, 'function_type', value)}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select Function Type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(functionTypesConfig).map(([id, tool], idx) => (
                                                <SelectItem key={idx} value={id}>
                                                    {id}
                                                </SelectItem>
                                            ))}

                                        </SelectContent>
                                    </Select>
                                    {/* Dynamic Fields Based on Type */}
                                    {
                                        dynamicFields(func, func.function_type, funcIndex)
                                    }
                                    

                                    <h3 className="text-base font-medium">Name</h3>
                                    <Input
                                        placeholder="Function Name"
                                        value={func.name || ''}
                                        onChange={(e) => handleChange(funcIndex, 'name', e.target.value)}
                                        className="w-full"
                                    />
                                    <h3 className="text-base font-medium">Description</h3>
                                    <Textarea
                                        placeholder="Function Description"
                                        value={func.description || ''}
                                        onChange={(e) => handleChange(funcIndex, 'description', e.target.value)}
                                        className="w-full"
                                    />
                                    {/* <h3 className="text-base font-medium">Server URL</h3>
                                    <Input
                                        placeholder="Function URL (Optional)"
                                        value={func.url || ''}
                                        onChange={(e) => handleChange(funcIndex, 'url', e.target.value)}
                                        className="w-full"
                                    /> */}
                                    <h3 className="text-base font-medium">Variables</h3>
                                    {/* Variable Input Fields */}
                                    {func.variables.map((variable, varIndex) => (
                                        <div key={varIndex} className="flex flex-row gap-2 justify-center items-center">
                                            <Input
                                                placeholder="Variable Name"
                                                value={variable.variableName || ''}
                                                onChange={(e) => handleVariableChange(funcIndex, varIndex, 'variableName', e.target.value)}
                                            />
                                            <Input
                                                placeholder="Variable Description"
                                                value={variable.variableDescription || ''}
                                                onChange={(e) => handleVariableChange(funcIndex, varIndex, 'variableDescription', e.target.value)}
                                            />
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleRemoveVariable(funcIndex, varIndex)}
                                                className="flex items-center text-red-500"
                                            >
                                                <Trash2 className="w-4 h-4 mr-1" />

                                            </Button>
                                        </div>
                                    ))}

                                    {/* Add Variable Button */}
                                    <Button
                                        variant="outline"
                                        onClick={() => handleAddVariable(funcIndex)}
                                        className="w-full flex items-center justify-center mt-2"
                                    >
                                        <Plus className="w-4 h-4 mr-2" />
                                        Add Variable
                                    </Button>

                                    {/* Remove Function Button */}
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleRemoveFunction(funcIndex)}
                                        className="flex items-center text-red-500 mt-4 w-full"
                                    >
                                        <Trash2 className="w-4 h-4 mr-1" />
                                        Remove Function
                                    </Button>


                                </div>
                            ))}

                            {/* Add Function Button */}
                            <Button variant="outline" onClick={handleAddFunction} className="w-full mt-4 flex items-center justify-center">
                                <Plus className="w-4 h-4 mr-2" />
                                Add Function
                            </Button>

                            <UploadFile asst_id={selectedChatbot?.asst_id} vector_store={selectedChatbot?.vector_store} session={session} />


                            {/* Save Button */}
                            <Button className="w-full mt-4 bg-button_primary hover:bg-blue-700" onClick={handleSave} disabled={saveLoad}>
                                {saveLoad ? <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500"></div> : <></>}
                                Save</Button>
                        </div>
                    </CardContent>
                </Card>
                <div className={isEmpty ? "flex flex-col items-center justify-center gap-6 h-full" : "hidden"}>
                    <img src="/no_chatbots.svg" width="243px" />
                    <p className="text-[#8899A8]"> No chatbot created click below to create one </p>
                    <Dialog open={isDialogOpen}>
                        <div>
                            <Button className="bg-button_primary hover:bg-blue-700 gap-2" onClick={() => setIsDialogOpen(true)}>Create ChatBot</Button>
                        </div>
                        <DialogContent className="h-5/6 overflow-y-scroll">
                            <DialogHeader>
                                <DialogTitle>
                                    Create ChatBot
                                </DialogTitle>
                            </DialogHeader>
                            <CreateChatbotModal fetchChatbots={fetchChatbots} DialogClose={DialogClose} setIsDialogOpen={setIsDialogOpen} />
                            <DialogFooter className="sm:justify-start">
                                <DialogClose asChild>
                                    <Button type="button" variant="secondary" onClick={() => setIsDialogOpen(false)}>
                                        Close
                                    </Button>
                                </DialogClose>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* ChatBot Preview Section */}
            <div className="col-span-1 bg-white shadow-none rounded-lg px-4 py-0 h-[85vh]">
                <h1 className="font-semibold text-xl text-h1_primary pt-0 pb-2">
                    Chatbot Preview
                </h1>

                <Card>
                    <CardHeader className="text-xl font-semibold flex flex-row justify-between items-center border-b-2 py-2">
                        <span>{selectedChatbot?.name}</span>
                        <Menubar className="border-none shadow-none m-0 p-0">
                            <MenubarMenu>
                                <MenubarTrigger>
                                    <EllipsisVertical />
                                </MenubarTrigger>
                                <MenubarContent>
                                    <MenubarItem onClick={handleGenerateEmbedCode}>Copy Embed Code</MenubarItem>
                                    {/* <MenubarItem onClick={handleGenerateEmbedCode}>Copy Script</MenubarItem> */}
                                    <MenubarItem onClick={handleChatReset}>Reset Chat</MenubarItem>
                                </MenubarContent>
                            </MenubarMenu>
                        </Menubar>
                    </CardHeader>
                    <CardContent className="h-[350px] w-full pt-4 px-2 pb-2 flex flex-col items-between gap-4">
                        <ChatMessageList className="text-sm px-0 m-0">
                            {
                                messageList?.map((msg, idx) => (<>
                                    {
                                        msg.role === 'system' ? <Alert variant="warning" className="" key={idx}>
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertTitle>System</AlertTitle>
                                            <AlertDescription dangerouslySetInnerHTML={{ __html: autoLinkMd(msg.content) }} />
                                                {/* <Markdown>{autoLinkMd(msg.content)}</Markdown> */}
                                            
                                        </Alert> : (
                                            msg.role === "embed-calendly" ? <div
                                                className="embed-container"
                                                dangerouslySetInnerHTML={{ __html: msg.content }}
                                            /> :
                                                    <ChatBubble variant={msg.role === 'user' ? 'sent' : 'received'} key={idx} className="w-52">
                                                        <ChatBubbleAvatar src={msg.role} fallback={msg.role === 'user' ? 'user' : 'bot'} className="text-xs w-6 h-6" />
                                                        <ChatBubbleMessage variant={msg.role === 'user' ? 'sent' : 'received'} className="px-2 py-1" dangerouslySetInnerHTML={{ __html: autoLinkMd(msg.content) }} />
                                                    </ChatBubble>
                                        )
                                    }
                                </>
                                ))
                            }
                            {msgLoad ? (
                                <ChatBubble variant='received'>
                                    <ChatBubbleAvatar fallback='bot' className="text-xs w-6 h-6" />
                                    <ChatBubbleMessage isLoading className="px-2 py-1" />
                                </ChatBubble>
                            ) : (<></>)}
                            <div ref={messagesEndRef} className="" />
                        </ChatMessageList>

                        {/* <div ref={messagesEndRef} /> */}

                        <div className="action-button-container flex justify-end gap-2 w-full overflow-x-scroll h-16">
                        {showActionButton && actionButtons.map(actionButtonProps => (
                                <Button className="bg-white text-button_primary border-button_primary hover:bg-button_primary hover:text-white border-2 py-1"
                                    onClick={() => {
                                        // Handle the button action
                                        //handleAction(actionButtonProps.message);
                                        if(actionButtonProps.type === "insert-message") setSendMessage(actionButtonProps.message); 
                                        if(actionButtonProps.type === "send-message") actionSendMessage(actionButtonProps.message);
                                        if(actionButtonProps.type === "send-message") setActionButtons((prev) => prev.filter(button => button !== actionButtonProps));
                                        console.log("Action executed with data:", actionButtonProps.message);
                                        //setShowActionButton(false); // Hide the button after action
                                    }}
                                >
                                    {actionButtonProps.label}{console.log("Action executed with data:", actionButtonProps)}
                                </Button>
                                )
                            )}
                            </div>

                    </CardContent>
                    <CardFooter className="border-t-2 flex justify-center py-2 px-1">
                    
                        <form onSubmit={(e) => {
                            e.preventDefault(); // Prevent default form submission behavior
                            if (!msgLoad) handleSendMessage(); // Call the button's click handler
                        }}
                            className={!startPrev ? 'hidden' : 'flex justify-center items-center w-full gap-2 relative'}
                            onKeyDown={handleKeyDown}
                        >
                            {showCannedMessages && filteredCannedMessages.length > 0 && (
                                <div className="absolute bottom-full left-0 w-full max-h-48 overflow-y-auto bg-white border rounded-lg shadow-lg mb-2 z-50">
                                    {filteredCannedMessages.map((msg, index) => (
                                        <div
                                            key={index}
                                            className={`p-2 hover:bg-gray-100 cursor-pointer border-b last:border-b-0 ${index === selectedCannedMessageIndex ? 'bg-gray-200' : ''
                                                }`}
                                            onClick={() => insertCannedMessage(msg.message)}
                                        >
                                            <span className="font-semibold text-gray-700">{msg.triggerText}</span>:
                                            <span className="text-gray-600 ml-2">{msg.message}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <Input
                                placeholder="Type your message..."
                                value={sendMessage}
                                onChange={handleSendMessageChange}
                                disabled={threadStatus === 'closed'}
                                className="flex-1"
                            />
                            <Button type="submit" className="bg-button_primary hover:bg-blue-700 px-2" disabled={msgLoad} > <SendHorizonal /> </Button>
                        </form>
                        <Button onClick={handleStartPrev} className={startPrev ? 'hidden' : 'bg-button_primary hover:bg-blue-700 w-full mx-2 flex flex-row gap-2 justify-center items-center'}
                            disabled={prevLoad} >
                            {prevLoad ? <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white"></div> : <></>}
                            Start Chat</Button>
                    </CardFooter>
                </Card>
            </div>
        </div>)
}

export default ChatBots;