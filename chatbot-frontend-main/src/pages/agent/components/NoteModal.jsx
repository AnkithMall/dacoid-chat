import { useState, useEffect } from "react";
import { SquarePen } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import axios from "@/api/axios";
import { useAuth } from "../../../components/AuthProvider";

const NoteModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const searchParams = new URLSearchParams(location.search);
  const threadId = searchParams.get("thread_id");
  const session = useAuth();

  useEffect(() => {
    if (isOpen && threadId) {
      fetchNote();
    }
  }, [isOpen, threadId]);

  const fetchNote = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/notes/${threadId}`, {
        headers: {
          Authorization: `Bearer ${session.user.access_token}`,
        },
      });
      setNote(res.data?.note || "");
    } catch (error) {
      console.error("Error fetching note:", error);
      setNote("");
    } finally {
      setLoading(false);
    }
  };

  const saveNote = async () => {
    try {
      setLoading(true);
      await axios.post(
        "/notes/",
        { thread_id: threadId, note: note },
        {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        }
      );
      setIsOpen(false);
    } catch (error) {
      console.error("Error saving note:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Open Modal Button */}
      <SquarePen
        className="h-5 w-5 cursor-pointer text-gray-600 hover:text-black"
        onClick={() => setIsOpen(true)}
      />

      {/* Notes Modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Note</DialogTitle>
          </DialogHeader>

          {/* Show Loader when Fetching Data */}
          {loading ? (
            <div className="flex justify-center items-center py-6">
              <div className="w-6 h-6 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
            </div>
          ) : (
            <>
              <Textarea
                className="w-full min-h-[100px] border p-2 rounded-md"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Write your notes here..."
              />
              <div className="flex justify-end mt-4">
                <Button variant="outline" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button className="ml-2" onClick={saveNote} disabled={loading}>
                  Save Changes
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default NoteModal;
