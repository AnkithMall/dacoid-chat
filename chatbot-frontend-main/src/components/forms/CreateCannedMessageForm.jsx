import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/hooks/use-toast";
import api from "@/api/axios";

const CreateCannedMessageForm = ({
  fetchMessages,
  DrawerClose,
  editingMessage = null,
}) => {
  const { selectedAccount } = useAuth();
  const session = useAuth();
  const { toast } = useToast();
  const [formData, setFormData] = useState(
    editingMessage || {
      triggerText: "",
      message: "",
    }
  );
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedAccount?.account_id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please select an account first",
      });
      return;
    }

    const payload = {
      ...formData,
      account: selectedAccount.account_id,
    };

    try {
      if (editingMessage) {
        await api.patch(`/canned-messages/${editingMessage._id}`, payload, {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        });
        toast({
          title: "Success",
          description: "Message updated successfully",
        });
      } else {
        await api.post("/canned-messages", payload, {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        });
        toast({
          title: "Success",
          description: "Message created successfully",
        });
      }
      DrawerClose();
      setFormData({ triggerText: "", message: "" });
      fetchMessages();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.response?.data?.message || "Operation failed",
      });
      console.error("Submission error:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-6">
      <div className="space-y-2">
        <Label htmlFor="triggerText" className="text-slate-500">
          Trigger Word/Phrase
        </Label>
        <Input
          id="triggerText"
          placeholder="e.g greeting, pricing_inquiry"
          value={formData.triggerText}
          onChange={(e) =>
            setFormData({ ...formData, triggerText: e.target.value })
          }
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="message" className="text-slate-500">
          Response
        </Label>
        <Textarea
          id="message"
          placeholder="Enter your predefined response..."
          value={formData.message}
          onChange={(e) =>
            setFormData({ ...formData, message: e.target.value })
          }
          required
          rows={4}
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={DrawerClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : editingMessage ? "Update" : "Create"}
        </Button>
      </div>
    </form>
  );
};

export default CreateCannedMessageForm;
