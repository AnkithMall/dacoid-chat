import { useEffect, useState } from "react";
import axios from "@/api/axios";
import { useAuth } from "../../../components/AuthProvider";

import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Pencil, Trash, Plus, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const FAQSection = () => {
  const session = useAuth();
  const token = session.user.access_token;
  const { toast } = useToast();
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [newFaq, setNewFaq] = useState({ question: "", answer: "" });
  const [editingFaq, setEditingFaq] = useState(null);
  const searchParams = new URLSearchParams(location.search);
  const [asst_id, setAsst_id] = useState(searchParams.get("asst_id"));


  useEffect(() => {
    if (asst_id) {
      fetchFAQs();
    }
  }, [asst_id]);

  
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const newAsstId = searchParams.get("asst_id");
    
    if (newAsstId !== asst_id) {
      setAsst_id(newAsstId);
      fetchFAQs(); // Fetch FAQs whenever the assistant ID changes
    }
  }, [location.search]);

  const fetchFAQs = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`faq-knowledge-base/${asst_id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFaqs(response.data);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch FAQs.",
      });
    }
    setLoading(false);
  };

  const handleAddFaq = async () => {
    try {
      newFaq.asst_id = asst_id;
      //`ai-services/${provider}/assistants/${asst_id}/upload/files`
      await axios.post(`faq-knowledge-base/`, newFaq, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast({ title: "Success", description: "FAQ added successfully!" });
      setOpenModal(false);
      setNewFaq({ question: "", answer: "" });
      fetchFAQs();
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to add FAQ.",
      });
    }
  };

  const handleUpdateFaq = async () => {
    try {
      await axios.patch(`faq-knowledge-base/${editingFaq._id}`, editingFaq, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast({
        title: "FAQ updated!",
        description: "FAQ updated successfully!",
      });
      setEditingFaq(null);
      fetchFAQs();
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update FAQ.",
      });
    }
  };

  const handleDeleteFaq = async (id) => {
    if (!confirm("Are you sure you want to delete this FAQ?")) return;
    try {
      await axios.delete(`faq-knowledge-base/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast({
        title: "FAQ deleted!",
        description: "FAQ deleted successfully!",
      });
      fetchFAQs();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete FAQ.",
      });
    }
  };

  return (
    <div className="p-4">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-4 border-b pb-2">
        <h2 className="text-xl font-bold">FAQ Section</h2>

        {/* Add FAQ Dialog */}
        <Dialog open={openModal} onOpenChange={setOpenModal}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus size={16} /> Add FAQ
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add FAQ</DialogTitle>
              <DialogDescription>
                Enter the question and answer.
              </DialogDescription>
            </DialogHeader>
            <Input
              placeholder="Question"
              value={newFaq.question}
              onChange={(e) =>
                setNewFaq({ ...newFaq, question: e.target.value })
              }
            />
            <Textarea
              placeholder="Answer"
              value={newFaq.answer}
              onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
            />
            <Button onClick={handleAddFaq} className="mt-2 w-full">
              Submit
            </Button>
          </DialogContent>
        </Dialog>
      </div>

      {/* Loader */}
      {loading && (
        <div className="flex justify-center items-center py-10">
          <Loader2 className="animate-spin" size={32} />
        </div>
      )}

      {/* No FAQs Message */}
      {!loading && faqs.length === 0 && (
        <div className="text-center text-gray-500 py-10">
          No FAQs available for this chatbot.
        </div>
      )}

      {/* FAQ List */}
      {!loading && faqs.length > 0 && (
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq) => (
            <AccordionItem key={faq._id} value={faq._id}>
              <AccordionTrigger>{faq.question}</AccordionTrigger>
              <AccordionContent className="flex flex-col gap-2">
                <p className="text-gray-700">{faq.answer}</p>
                <div className="flex gap-2">
                  {/* Edit Dialog */}
                  <Dialog
                    open={editingFaq?._id === faq._id}
                    onOpenChange={(isOpen) => !isOpen && setEditingFaq(null)}
                  >
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex items-center gap-1"
                        onClick={() => setEditingFaq(faq)}
                      >
                        <Pencil size={14} /> Edit
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Edit FAQ</DialogTitle>
                      </DialogHeader>
                      <Input
                        placeholder="Question"
                        value={editingFaq?.question || ""}
                        onChange={(e) =>
                          setEditingFaq({
                            ...editingFaq,
                            question: e.target.value,
                          })
                        }
                      />
                      <Textarea
                        placeholder="Answer"
                        value={editingFaq?.answer || ""}
                        onChange={(e) =>
                          setEditingFaq({
                            ...editingFaq,
                            answer: e.target.value,
                          })
                        }
                      />
                      <Button onClick={handleUpdateFaq} className="mt-2 w-full">
                        Update
                      </Button>
                    </DialogContent>
                  </Dialog>

                  {/* Delete Button */}
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDeleteFaq(faq._id)}
                    className="flex items-center gap-1"
                  >
                    <Trash size={14} /> Delete
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
};

export default FAQSection;
