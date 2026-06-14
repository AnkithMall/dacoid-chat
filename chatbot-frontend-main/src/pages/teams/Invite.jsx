import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import api from "@/api/axios"; // Adjust the axios import based on your setup
import { useAuth } from "../../components/AuthProvider";
import { supabase } from "../../supabaseClient";
import { useContext } from "react";
import { AuthContext } from "../../components/AuthProvider";

const Invite = () => {
  const { user, setUser, selectedAccount } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState(""); // State for invite status
  const [loading, setLoading] = useState(false); // State for loading status
  const [token, setToken] = useState("");
  const [inviteName, setInviteName] = useState("");

  useEffect(() => {
    // Extract the token and name from the query parameters
    const params = new URLSearchParams(location.search);
    const inviteToken = params.get("token");
    const invitename = params.get("name");

    if (inviteToken && invitename) {
      setToken(inviteToken); // Set the token in state
      setInviteName(invitename); // Set the invitee's name in state
    } else {
      alert("Invalid invitation link."); // Handle missing token or name
      navigate("/"); // Redirect to home or login page
    }
  }, [location.search, navigate]);

  // Function to handle accepting the invite
  const handleAcceptInvite = async () => {
    if (!token) {
      setStatus("Invalid invitation link");
      return;
    }
    if (!user?.access_token) {
      setStatus("Please log in to accept the invitation");
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.rpc('accept_invitation', {
      lookup_invitation_token: token,
    });
    if (error) {
      setStatus(error.message);
      setLoading(false);
      return;
    }
    // Refresh the user session to reflect the new account
    const { data: { user: updatedUser }, error: userError } = await supabase.auth.refreshSession();

    if (userError) {
      throw userError;
    }

    // Update the AuthProvider context with the new user data
    setUser(updatedUser);

    // Navigate to the teams page
    navigate(`/chatbot?account=${selectedAccount?.account_id}`, { replace: true });
    setLoading(false);
    // try {
      
    //   // Call the backend to accept the invite
    //   const response = await api.post(
    //     "/invite-member/accept-invite",
    //     { token },
    //     {
    //       headers: {
    //         Authorization: `Bearer ${user.access_token}`,
    //       },
    //     }
    //   );

    //   if (response.data.success) {
        
    //   } else {
    //     throw new Error(response.data.message || "Failed to accept invitation");
    //   }
    // } catch (err) {
    //   setStatus(err.message);
    // } finally {
    //   setLoading(false);
    // }
  };

  return (
    <div className="container mx-auto p-6">
      <h1>Team Invitation</h1>
      {loading ? (
        <p>Loading...</p> // Show loading state
      ) : (
        <>
          <p>Hello {inviteName}, you’ve been invited to join a team. Click below to accept:</p>
          <button
            onClick={handleAcceptInvite}
            className="bg-blue-500 text-white rounded p-2 mt-2"
          >
            Accept Invitation
          </button>
          {status && <p className="text-red-500 mt-2">{status}</p>}
        </>
      )}
    </div>
  );
};

export default Invite;