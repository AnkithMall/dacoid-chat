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
import { Button } from "@/components/ui/button"
import { Search, EllipsisVertical, Trash2, Plus, SendHorizonal, LoaderPinwheel } from "lucide-react";



const ChatbotList = () => {
    const [chatbotList, setChatbotList] = useState([]);
    const [selectedChatbot, setSelectedChatbot] = useState({});
    const [loading, setLoading] = useState(false);

    const fetchChatbots = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/list_chatbot');
            if (response.status === 200) {
                setChatbotList(response.data.chatbots);
                console.log(response);
            }
        } catch (error) {
            console.error("Error fetching chatbots:", error);
        } finally {
            setLoading(false);
        }
    }
    useEffect(() => {
        fetchChatbots()
    }, [])
    const handleSelectChatbot = (chatbot) => {
        setSelectedChatbot(chatbot)
        console.log("chatbot ",chatbot);
        //navigate(`/chatbot?asst_id=${chatbot.asst_id}`);
    }
    

    return (
        <div className="col-span-1 bg-white shadow-md rounded-lg p-4 h-[95vh] overflow-y-scroll">
            <h1 className="font-semibold text-xl text-h1_primary flex flex-row justify-between items-center">
                ChatBot
                <Dialog>
                    <DialogTrigger asChild>
                        <Button className="bg-button_primary hover:bg-blue-700 gap-2"><Plus /> New</Button>
                    </DialogTrigger>
                    <DialogContent className="h-5/6 overflow-y-scroll">
                        <DialogHeader>
                            <DialogTitle>
                                Create ChatBot
                            </DialogTitle>
                        </DialogHeader>
                        <CreateChatbotModal fetchChatbots={fetchChatbots} DialogClose={DialogClose} />
                        <DialogFooter className="sm:justify-start">
                            <DialogClose asChild>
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
            <div>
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
            <div className="py-4 w-full gap-2 flex flex-col">
                {
                    loading ? (<LoaderPinwheel />) : (
                        <>
                            {

                                chatbotList.map((chatbot) => (
                                    <div
                                        key={chatbot._id}
                                        style={{
                                            backgroundColor: chatbot._id === selectedChatbot?._id ? '#E1E8FF' : 'white'
                                        }}
                                        onClick={() => handleSelectChatbot(chatbot)}
                                        className="card w-full py-2 rounded-sm flex flex-row justify-center items-center gap-2 cursor-pointer">
                                        <EllipsisVertical />
                                        <div className="">
                                            <h3 className="text-text_primary font-medium text-base">{chatbot.name}</h3>
                                            <span className="text-text_gray font-medium text-sm">{chatbot._id}</span>
                                            <p className="text-text_gray font-medium text-sm">{chatbot.description.slice(0, 25)}...</p>
                                        </div>
                                    </div>
                                ))
                            }
                        </>
                    )
                }

            </div>
        </div>
    )

}

export default ChatbotList;