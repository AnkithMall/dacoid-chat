import React, { useState, useEffect } from 'react';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, Pencil, Trash2, Copy, Info } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const CannedMessages = () => {
  const [messages, setMessages] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingMessage, setEditingMessage] = useState(null);
  const [formData, setFormData] = useState({
    triggerText: '',
    message: '',
    account: ''
  });
  const { toast } = useToast();
  const { selectedAccount } = useAuth();
  const session = useAuth();
  console.log("current session ", session);
  console.log("current account ",selectedAccount);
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
        description: "No account selected"
      });
      return;
    }

    try {
      setLoading(true);
      const response = await api.get(`/canned-messages/${selectedAccount.account_id}`, {
        headers: {
          'Authorization': `Bearer ${session.user.access_token}`
        }
      });
      setMessages(response.data);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch canned messages"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedAccount?.account_id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please select an account first"
      });
      return;
    }

    // Prepare the payload with account in the body
    const payload = {
      ...formData,
      account: selectedAccount.account_id
    };

    try {
      if (editingMessage) {
        await api.patch(`/canned-messages/${editingMessage._id}`, payload, {
          headers: {
            'Authorization': `Bearer ${session.user.access_token}`
          }
        });
        toast({
          title: "Success",
          description: "Message updated successfully"
        });
      } else {
        await api.post('/canned-messages', payload, {
          headers: {
            'Authorization': `Bearer ${session.user.access_token}`
          }
        });
        toast({
          title: "Success",
          description: "Message created successfully"
        });
      }
      setIsModalOpen(false);
      resetForm();
      fetchMessages();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.response?.data?.message || "Operation failed"
      });
      console.error("Submission error:", error);
    }
  };

  const handleDelete = async (id) => {
    if (!selectedAccount?.account_id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No account selected"
      });
      return;
    }

    if (window.confirm('Are you sure you want to delete this message?')) {
      try {
        await api.delete(`/canned-messages/${selectedAccount.account_id}/${id}`, {
          headers: {
            'Authorization': `Bearer ${session.user.access_token}`
          }
        });
        toast({
          title: "Success",
          description: "Message deleted successfully"
        });
        fetchMessages();
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to delete message"
        });
      }
    }
  };

  const handleDuplicate = async (message) => {
    if (!selectedAccount?.account_id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No account selected"
      });
      return;
    }

    try {
      await api.post(`/canned-messages/${selectedAccount.account_id}/${message._id}/duplicate`, {}, {
        headers: {
          'Authorization': `Bearer ${session.user.access_token}`
        }
      });
      toast({
        title: "Success",
        description: "Message duplicated successfully"
      });
      fetchMessages();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to duplicate message"
      });
    }
  };

  const resetForm = () => {
    setFormData({ 
      triggerText: '', 
      message: '',
      account: ''
    });
    setEditingMessage(null);
  };

  const openEditModal = (message) => {
    console.log("message ", message);
    
    setEditingMessage(message);
    setFormData({
      triggerText: message.triggerText,
      message: message.message,
      account: selectedAccount.account_id
    });
    setIsModalOpen(true);
  };

  if (!selectedAccount?.account_id) {
    return (
      <div className="container mx-auto py-10 text-center">
        <h2 className="text-2xl font-bold mb-4">Canned Messages</h2>
        <p className="text-gray-500">Please select an account to manage canned messages.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Canned Messages</h2>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              resetForm();
              setIsModalOpen(true);
            }}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add New Message
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingMessage ? 'Edit Canned Message' : 'Add New Canned Message'}</DialogTitle>
              <DialogDescription>
                {editingMessage 
                  ? 'Modify the details of your existing canned message' 
                  : 'Create a new canned message for quick responses'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="triggerText">Trigger Text</Label>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-500">#</span>
                  <Input
                    id="triggerText"
                    value={formData.triggerText}
                    onChange={(e) => setFormData(prev => ({ ...prev, triggerText: e.target.value }))}
                    required
                    className="flex-1"
                    placeholder="Type shortcut..."
                  />
                  {/* <Info className="h-4 w-4 text-gray-500" title="Enter at least one shortcut." /> */}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                  required
                  rows={4}
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" type="button" onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingMessage ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Trigger Text</TableHead>
              <TableHead>Message</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {messages.map((message, idx) => (
              <TableRow key={`message-${idx}`}>
                <TableCell>{message.triggerText}</TableCell>
                <TableCell className="max-w-md truncate">{message.message}</TableCell>
                <TableCell>{new Date(message.createdAt).toLocaleDateString()}</TableCell>
                <TableCell>
                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditModal(message)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(message._id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDuplicate(message)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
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

export default CannedMessages;