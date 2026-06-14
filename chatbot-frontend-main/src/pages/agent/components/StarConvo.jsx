import { useState, useEffect } from "react";
import axios from "@/api/axios";
import { useAuth } from "../../../components/AuthProvider";

const StarConvo = ( { fetchThreads }) => {
  const [isStarred, setIsStarred] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchParams = new URLSearchParams(location.search);
  const threadId = searchParams.get("thread_id");
  const session = useAuth();

  useEffect(() => {
    if (threadId) {
      fetchStarStatus();
    }
  }, [threadId]);

  const fetchStarStatus = async () => {
    try {
      const res = await axios.get(`/thread/star/${threadId}`, {
        headers: {
          Authorization: `Bearer ${session.user.access_token}`,
        },
      });
      setIsStarred(res.data?.starred || false);
    } catch (error) {
      console.error("Error fetching star status:", error);
      setIsStarred(false);
    }
  };

  const toggleStar = async () => {
    if (loading) return; // Prevent multiple requests while loading
    try {
      setLoading(true);
      const res = await axios.post(
        `/thread/star/${threadId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${session.user.access_token}`,
          },
        }
      );
      setIsStarred(res.data?.starred);
      fetchThreads();
    } catch (error) {
      console.error("Error toggling star status:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      className={`text-sm ${
        loading
          ? "text-gray-400 cursor-not-allowed"
          : isStarred
          ? "text-yellow-600 hover:text-yellow-800"
          : "text-gray-600 hover:text-gray-800"
      }`}
      onClick={toggleStar}
      disabled={loading}
    >
      {loading
        ? "Updating..."
        : isStarred
        ? "Remove star from this conversation"
        : "Star this conversation"}
    </button>
  );
};

export default StarConvo;
