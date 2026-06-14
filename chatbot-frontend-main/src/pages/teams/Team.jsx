import React, { useState, useEffect } from "react";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { supabase } from "../../supabaseClient";
import axios from "@/api/axios";
import { useAuth } from "../../components/AuthProvider";


const Team = () => {
  const session = useAuth()
  console.log("session = ",session)
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteError, setInviteError] = useState("");
  const [inviteSuccess, setInviteSuccess] = useState(false);

  // New states for creating a team
  const [newTeamName, setNewTeamName] = useState("");
  // const [newTeamSlug, setNewTeamSlug] = useState("");
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState(false);

  // New state for team members
  const [teamMembers, setTeamMembers] = useState([]);
  const [teamMembersError, setTeamMembersError] = useState("");

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        setLoading(true);
        let { data, error } = await supabase.rpc("get_accounts");
        if (error) console.error(error);
        else console.log("accounts = ", data);
        setTeams(data);
      } catch (err) {
        setError("Failed to load teams");
      } finally {
        setLoading(false);
      }
    };

    fetchTeams();
  }, []);

  useEffect(() => {
    const fetchTeamMembers = async () => {
      if (!selectedTeam) return;
      // Check if the user has the "owner" role
      if (selectedTeam.account_role !== "owner") {
        setTeamMembersError("You do not have the privilege to see team members.");
        setTeamMembers([]);
        return;
      } else {
        setTeamMembersError(""); // Reset error message if the user has the privilege
      }
      
      try {

        let { data, error } = await supabase.rpc("get_account_members", {
          account_id: selectedTeam.account_id,
          results_limit: 100,  
          results_offset: 0
        });
        console.log("team members ",data);
        
        if (error) console.error("Failed to fetch team members:", error);
        else setTeamMembers(data);
      } catch (err) {
        console.error("Failed to load team members:", err);
      }
    };

    fetchTeamMembers();
  }, [selectedTeam]);


  const handleInviteMember = async () => {
    setInviteError("");
    setInviteSuccess(false);

    if (!inviteEmail || !selectedTeam) {
      setInviteError("Please select a team and enter an email.");
      return;
    }

    try {
      const { data, error } = await supabase.rpc("create_invitation", {
        account_id: selectedTeam.account_id,
        account_role: "member",
        invitation_type: "one_time"
      });

      const isSent = await sendInvitationEmail(inviteEmail,data.token)
      console.log("invitation :", data);
      //console.error(error);
      
      if (error) {
        throw new Error(error.message);
      }
      isSent?setInviteSuccess(true):setCreateSuccess(false);
      setInviteEmail(""); // Reset email input on success
    } catch (err) {
      setInviteError("Failed to invite member: " + err.message);
    }
  };

  const sendInvitationEmail = async (inviteMail,token) => {
    const inviteLink = 'backend/endpoint_to_handle_accept/token='
    const res = await axios.post(`/invite-member`,{'token':token,'email':inviteMail,'name':inviteName },{
        headers:{
            'Authorization': `Bearer ${session.user.access_token}`
        }
    })
    console.log("invite res ",res)
    if(res.data.success) return true
    else false

  }

  // New function to create a team
  const handleCreateTeam = async () => {
    setCreateError("");
    setCreateSuccess(false);

    if (!newTeamName) {
      setCreateError("Team name is required.");
      return;
    }

    try {
      let { data, error } = await supabase.rpc('create_account', {
        name: newTeamName,
        slug:`${newTeamName}_${Date.now().toString(36)}`
      });

      if (error) {
        throw new Error(error.message);
      }
      console.log("created team ",data);
      
      
      // Send agent data to update BotSettings
      const res = await axios.patch(`/settings/${data.account_id}`,  
        {
          "account_id":data.account_id,
          "agents":[],
          "botSettings":[]
        }, 
        {
          headers: {
            'Authorization': `Bearer ${session.user.access_token}`
          }
        });
        console.log("PAtch REs ",res);
        if(res.status !== 200){
          throw new Error(res);
        }
      
      setCreateSuccess(true);
      setNewTeamName(""); // Reset input on success
      // setNewTeamSlug("");
      // Optionally refresh the teams list
      setTeams((prev) => [...prev, data]); // Add new team to state
    } catch (err) {
      setCreateError("Failed to create team: " + err.message);
    }
  };

  // New function to delete a team member
  const handleDeleteMember = async (userId) => {
    try {
      const { data, error } = await supabase.rpc("remove_account_member", {
        account_id: selectedTeam.account_id,
        user_id: userId,
      });

      if (error) {
        console.error("Failed to remove member:", error);
        return;
      }
      
      // Update the local team members state after deletion
      setTeamMembers((prevMembers) => prevMembers.filter(member => member.user_id !== userId));
      console.log("Member removed:", data);
    } catch (err) {
      console.error("Error removing member:", err);
    }
  };
  
  
   

  if (loading) return <p>Loading teams...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="container mx-auto p-6 flex space-x-6 h-[85vh] overflow-y-scroll">
      {/* Left Sidebar: Teams List */}
      <div className="w-1/3">
        <h2 className="text-2xl font-bold mb-4">Teams</h2>
        <div className="space-y-4 h-80 overflow-y-scroll">
          {teams.map((team) => (
            <Card
              key={team.account_id}
              className={`border p-4 shadow-sm cursor-pointer ${selectedTeam?.account_id === team.account_id ? "border-blue-500" : ""}`}
              onClick={() => setSelectedTeam(team)}
            >
              <CardContent>
                <CardTitle className="text-lg font-semibold">{team.name}</CardTitle>
                <p className="text-gray-700">{team.account_role}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Create New Team Section */}
        <div className="border p-4 rounded-lg shadow-sm mt-6">
          <h3 className="text-xl font-semibold mb-4">Create New Team</h3>
          <input
            type="text"
            className="border rounded p-2 w-full mb-2"
            placeholder="Enter team name"
            value={newTeamName}
            onChange={(e) => setNewTeamName(e.target.value)}
          />
          {/* <input
            type="text"
            className="border rounded p-2 w-full mb-2"
            placeholder="Enter team slug (optional)"
            value={newTeamSlug}
            onChange={(e) => setNewTeamSlug(e.target.value)}
          /> */}
          <button
            className="bg-blue-500 text-white rounded p-2 w-full mt-2"
            onClick={handleCreateTeam}
          >
            Create Team
          </button>
          {createError && <p className="text-red-500 mt-2">{createError}</p>}
          {createSuccess && <p className="text-green-500 mt-2">Team created successfully!</p>}
        </div>
      </div>

      {/* Right Sidebar: Selected Team Details and Invite Button */}
      <div className="w-2/3">
        <h2 className="text-2xl font-bold mb-4">Team Details</h2>
        {selectedTeam ? (
          <div>
            <Card className="border shadow-sm p-6 mb-6">
              <CardContent>
                <CardTitle className="text-lg font-semibold">{selectedTeam.name}</CardTitle>
                <p><strong>Role:</strong> {selectedTeam.account_role}</p>
                <p><strong>Primary Owner:</strong> {selectedTeam.is_primary_owner ? "Yes" : "No"}</p>
                <p><strong>Personal Account:</strong> {selectedTeam.personal_account ? "Yes" : "No"}</p>
                <p><strong>Created At:</strong> {new Date(selectedTeam.created_at).toLocaleString()}</p>
                <p><strong>Updated At:</strong> {new Date(selectedTeam.updated_at).toLocaleString()}</p>
              </CardContent>
            </Card>

            {/* Team Members List */}
            <div className="border p-4 rounded-lg shadow-sm mb-6">
              <h3 className="text-xl font-semibold mb-4">Team Members</h3>
              {teamMembersError && <p className="text-red-500">{teamMembersError}</p>}
              {teamMembers.map((member) => (
                <div key={member.user_id} className="flex items-center justify-between p-2 border-b last:border-b-0">
                  <div>
                    <p className="text-lg font-semibold">{member.email}</p>
                    <p className="text-gray-500">{member.account_role}</p>
                  </div>
                  {!member.is_primary_owner && (
                    <button
                      className="bg-red-500 text-white rounded p-2"
                      onClick={() => handleDeleteMember(member.user_id)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Invite Member Section */}
            <div className="border p-4 rounded-lg shadow-sm">
              <h3 className="text-xl font-semibold mb-4">Invite New Member</h3>
              <input
                type="text"
                className="border rounded p-2 w-full mb-2"
                placeholder="Enter Agent's Name"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
              />
              <input
                type="email"
                className="border rounded p-2 w-full mb-2"
                placeholder="Enter Agent's email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
              <button
                className="bg-blue-500 text-white rounded p-2 w-full mt-2"
                onClick={handleInviteMember}
              >
                Invite Member as Owner
              </button>
              {inviteError && <p className="text-red-500 mt-2">{inviteError}</p>}
              {inviteSuccess && <p className="text-green-500 mt-2">Member invited successfully!</p>}
            </div>

          </div>
        ) : (
          <p>Select a team to view details.</p>
        )}
      </div>
    </div>
  );
};

export default Team;
