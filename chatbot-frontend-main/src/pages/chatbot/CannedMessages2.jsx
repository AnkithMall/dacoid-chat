import React, { useState, useEffect } from "react";
import api from "@/api/axios";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, Pencil, Trash2, Copy, Info, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Drawer,
  DrawerContent,
  DrawerTrigger,
  DrawerClose,
} from "@/components/ui/drawer";
import CreateCannedMessageForm from "../../components/forms/CreateCannedMessageForm";
import { useNavigate } from "react-router-dom";
const CannedMessages2 = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingMessage, setEditingMessage] = useState(null);
  const [formData, setFormData] = useState({
    triggerText: "",
    message: "",
    account: "",
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { toast } = useToast();
  const { selectedAccount } = useAuth();
  const session = useAuth();
  const searchParams = new URLSearchParams(location.search);
  const navigate = useNavigate();
  useEffect(()=>{
    const account_id = searchParams.get("account");
    if(account_id){
      session.setSelectedAccount(session.accounts.find(account=>account.account_id===account_id))
    }else{
      if(session.selectedAccount?.account_id){
        searchParams.set("account",session?.selectedAccount?.account_id)
      }else{
        session.setSelectedAccount(session.accounts[0])
        searchParams.set("account",session.selectedAccount?.account_id)
      }
    }
  },[])
  useEffect(()=>{
    if(session.selectedAccount){
      searchParams.set("account",session.selectedAccount?.account_id)
      navigate(`${location.pathname}?${searchParams.toString()}`, {
        replace: true,
      });
    }
  },[session.selectedAccount])

  console.log("current session ", session);
  console.log("current account ", selectedAccount);
  useEffect(() => {
    if (selectedAccount?.account_id) {
      fetchMessages();
    }
  }, [selectedAccount]);

  const fetchMessages = async () => {
    if (!selectedAccount?.account_id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No account selected",
      });
      return;
    }

    try {
      setLoading(true);
      const response = await api.get(
        `/canned-messages/${selectedAccount.account_id}`,
        {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        }
      );
      setMessages(response.data);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch canned messages",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!selectedAccount?.account_id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No account selected",
      });
      return;
    }

    if (window.confirm("Are you sure you want to delete this message?")) {
      try {
        await api.delete(
          `/canned-messages/${selectedAccount.account_id}/${id}`,
          {
            headers: {
              Authorization: `Bearer ${session.user.access_token}`,
            },
          }
        );
        toast({
          title: "Success",
          description: "Message deleted successfully",
        });
        fetchMessages();
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to delete message",
        });
      }
    }
  };

  const handleDuplicate = async (message) => {
    if (!selectedAccount?.account_id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No account selected",
      });
      return;
    }

    try {
      await api.post(
        `/canned-messages/${selectedAccount.account_id}/${message._id}/duplicate`,
        {},
        {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        }
      );
      toast({
        title: "Success",
        description: "Message duplicated successfully",
      });
      fetchMessages();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to duplicate message",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      triggerText: "",
      message: "",
      account: "",
    });
    setEditingMessage(null);
  };

  const openEditDrawer = (message) => {
    setEditingMessage(message);
    setIsDrawerOpen(true);
  };

  if (!selectedAccount?.account_id) {
    return (
      <div className="container mx-auto py-10 text-center">
        <h2 className="text-2xl font-bold mb-4">Canned Messages</h2>
        <p className="text-gray-500">
          Please select an account to manage canned messages.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Canned Messages</h2>
        <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen} direction="right">
          <DrawerTrigger asChild>
            <Button
              onClick={() => {
                resetForm();
                setIsDrawerOpen(true);
              }}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Add New Message
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-bold">
                {editingMessage
                  ? "Edit Canned Message"
                  : "Add Canned Response"}
              </h2>
              <DrawerClose>
                <Button variant="ghost" size="icon">
                  <X />
                </Button>
              </DrawerClose>
            </div>
            <CreateCannedMessageForm
              fetchMessages={fetchMessages}
              DrawerClose={() => setIsDrawerOpen(false)}
              editingMessage={editingMessage}
            />
          </DrawerContent>
        </Drawer>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-black">Trigger</TableHead>
              <TableHead className="text-black">Response Preview</TableHead>
              <TableHead className="text-black">Date Created</TableHead>
              <TableHead className="text-black px-4">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {messages.map((message, idx) => (
              <TableRow key={`message-${idx}`}>
                <TableCell className="text-slate-500">
                  {message.triggerText}
                </TableCell>
                <TableCell className="max-w-md truncate text-slate-500">
                  {message.message}
                </TableCell>
                <TableCell className="text-slate-500">
                  {new Date(message.createdAt).toLocaleString()}
                </TableCell>
                <TableCell>
                  <div className="flex">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditDrawer(message)}
                    >
                      <Pencil className="h-4 w-4 text-blue-500" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(message._id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>

                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDuplicate(message)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="bg-white text-black">
                          Duplicate
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default CannedMessages2;
