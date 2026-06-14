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
import { Label } from "@/components/ui/label";
import { PlusCircle, Trash2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import { supabase } from "../../supabaseClient";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNavigate } from "react-router-dom";
const Teams = () => {
  const searchParams = new URLSearchParams(location.search);

  const { user, selectedAccount, accounts, setSelectedAccount } = useAuth();
  const [team, setTeam] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteSuccess, setInviteSuccess] = useState(false);
  const [inviteError, setInviteError] = useState("");
  const [teamMembers, setTeamMembers] = useState([]);
  const [deleteConfirmation, setDeleteConfirmation] = useState(false);
  const [userIdToDelete, setUserIdToDelete] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [updateRoleDrawerOpen, setUpdateRoleDrawerOpen] = useState(false);
  const [newAccountRole, setNewAccountRole] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const account_id = searchParams.get("account");
    if (account_id) {
      setSelectedAccount(
        accounts.find((account) => account.account_id === account_id)
      );
    } else {
      if (selectedAccount?.account_id) {
        searchParams.set("account", selectedAccount?.account_id);
      } else {
        setSelectedAccount(accounts[0]);
        searchParams.set("account", selectedAccount?.account_id);
      }
    }
  }, []);
  useEffect(() => {
    if (selectedAccount) {
      searchParams.set("account", selectedAccount?.account_id);
      navigate(`${location.pathname}?${searchParams.toString()}`, {
        replace: true,
      });
    }
  }, [selectedAccount]);
  useEffect(() => {
    const fetchTeam = async () => {
      setLoading(true);
      try {
        const { data, error: supabaseError } = await supabase.rpc(
          "get_accounts"
        );
        if (supabaseError) throw supabaseError;
        if (!data?.length) throw new Error("No team found");
        setTeam(data[0]);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchTeam();
  }, []);

  useEffect(() => {
    if (!selectedAccount?.account_id) return;

    const fetchTeamMembers = async () => {
      try {
        const { data, error: supabaseError } = await supabase.rpc(
          "get_account_members",
          {
            account_id: selectedAccount?.account_id,
            results_limit: 100,
            results_offset: 0,
          }
        );
        if (supabaseError) throw supabaseError;
        setTeamMembers(data || []);
      } catch (err) {
        setError(err.message);
      }
    };
    fetchTeamMembers();
  }, [selectedAccount?.account_id, teamMembers]);

  const sendInvitationEmail = async (inviteMail, token) => {
    try {
      const res = await api.post(
        "/invite-member",
        {
          token,
          email: inviteMail,
          name: "Team Member",
        },
        {
          headers: {
            Authorization: `Bearer ${user?.access_token}`,
          },
        }
      );
      return res.data.success;
    } catch (error) {
      console.error("Failed to send email:", error);
      return false;
    }
  };

  const handleInviteMember = async () => {
    setLoading(true);
    setInviteError("");
    setInviteSuccess(false);
    console.log("team :", team);
    // if (!inviteEmail || !team) {
    //   setInviteError("Please select a team and enter an email.");
    //   return;
    // }
    if (!inviteEmail) {
      setInviteError("Please enter an email.");
      setLoading(false);
      return;
    }
    if (!selectedAccount) {
      setLoading(false);
      setInviteError("Please select an Organization.");
      return;
    }

    try {
      console.log("team :", selectedAccount);
      const { data, error } = await supabase.rpc("create_invitation", {
        account_id: selectedAccount.account_id,
        account_role: "member",
        invitation_type: "one_time",
      });

      console.log("invitation :", data);
      console.log("invitation :", error);

      if (error) throw new Error(error.message);

      const isSent = await sendInvitationEmail(inviteEmail, data.token);
      if (isSent) {
        setInviteSuccess(true);
        setInviteEmail("");
      } else {
        setInviteError("Failed to send email.");
      }
    } catch (err) {
      setInviteError("Failed to invite member: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMember = async (member) => {
    if (selectedAccount.account_role !== "owner") {
      alert("You do not have the privilege to delete team members.");
      return;
    }
    if (
      selectedAccount.account_role === "owner" &&
      member.account_role === "owner"
    ) {
      alert("You cannot delete the owner of the team.");
      return;
    }
    setUserIdToDelete(member.user_id);
    setDeleteConfirmation(true);
  };

  const handleUpdateRole = (member) => {
    if (selectedAccount.account_role !== "owner") {
      console.error("Only owners can change roles");
      return;
    }
    setSelectedMember(member);
    setUpdateRoleDrawerOpen(true);
  };

  const handleRoleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!selectedMember) {
      console.error("No member selected for role update.");
      return;
    }

    if (selectedAccount.account_role !== "owner") {
      alert("Only owners can change roles");
      return;
    }

    try {
      const { data, error } = await supabase.rpc("update_account_user_role", {
        account_id: selectedAccount.account_id,
        make_primary_owner: false,
        new_account_role: newAccountRole,
        user_id: selectedMember.user_id,
      });

      if (error) throw error;

      setUpdateRoleDrawerOpen(false);
      setTeamMembers((prev) =>
        prev.map((member) =>
          member.user_id === selectedMember.user_id
            ? { ...member, account_role: newAccountRole }
            : member
        )
      );
    } catch (err) {
      console.error("Error updating role:", err.message);
    }
  };

  const handleConfirmDelete = async () => {
    try {
      const { data, error } = await supabase.rpc("remove_account_member", {
        account_id: selectedAccount.account_id,
        user_id: userIdToDelete,
      });
      if (error) throw new Error(error.message);
      console.log("Member removed:", data);
      window.location.reload(); // Refresh the page after deletion
    } catch (err) {
      console.error("Error removing member:", err);
    } finally {
      setDeleteConfirmation(false);
      setUserIdToDelete(null);
    }
  };

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="flex justify-between items-center mb-6">
        <div className="space-y-2">
          <h2 className="text-xl font-bold">Team Members</h2>
          <h3 className="text-gray-500">{`Organization: ${selectedAccount?.name}`}</h3>
        </div>

        <Drawer direction="right">
          <DrawerTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Invite Member
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <div className="p-4">
              <h3 className="text-lg font-semibold mb-4">Invite Team Member</h3>
              <Label htmlFor="inviteEmail">Email</Label>
              <Input
                id="inviteEmail"
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="Enter email"
              />
              {inviteError && <p className="text-red-500">{inviteError}</p>}
              {inviteSuccess && (
                <p className="text-green-500">Invitation sent!</p>
              )}
              <Button
                onClick={handleInviteMember}
                className="mt-4 flex items-center justify-center"
                disabled={loading} // Disable button when loading
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white"></div>
                ) : (
                  "Invite"
                )}
              </Button>
            </div>
          </DrawerContent>
        </Drawer>

        <Drawer
          direction="right"
          open={updateRoleDrawerOpen}
          onOpenChange={setUpdateRoleDrawerOpen}
        >
          <DrawerContent className="p-6 w-[400px]">
            <h3 className="text-lg font-semibold mb-4">Edit member</h3>
            <form onSubmit={handleRoleUpdateSubmit}>
              <div className="mb-6">
                <label
                  htmlFor="role"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Change role
                </label>
                <select
                  id="role"
                  name="role"
                  value={newAccountRole}
                  onChange={(e) => setNewAccountRole(e.target.value)}
                  className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="owner">Owner</option>
                  <option value="member">Member</option>
                </select>
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  variant="ghost"
                  onClick={() => setUpdateRoleDrawerOpen(false)}
                  className="border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-100"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                  onClick={() => handleRoleUpdateSubmit}
                >
                  Save changes
                </Button>
              </div>
            </form>
          </DrawerContent>
        </Drawer>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Created At</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="border-b">
          {teamMembers.map((member) => (
            <TableRow key={member.user_id} className="hover:bg-[#f9fafb]">
              <TableCell
                className="flex items-center space-x-2"
                onClick={() => {
                  handleUpdateRole(member);
                  setUpdateRoleDrawerOpen(true);
                }}
              >
                <Avatar>
                  <AvatarImage />
                  <AvatarFallback>CN</AvatarFallback>
                </Avatar>
                <div
                  className={` ${
                    selectedAccount.account_role === "owner"
                      ? "cursor-pointer"
                      : ""
                  }`}
                >
                  <div className="font-inter text-base">{member.name}</div>
                  <div className="text-[#667085]">{member.email}</div>
                </div>
              </TableCell>
              <TableCell
                className={`text-[#667085] ${
                  selectedAccount.account_role === "owner"
                    ? "cursor-pointer"
                    : ""
                }`}
                onClick={() => {
                  handleUpdateRole(member);
                  setUpdateRoleDrawerOpen(true);
                }}
              >
                {member.email}
              </TableCell>
              <TableCell
                className={`text-[#667085] ${
                  selectedAccount.account_role === "owner"
                    ? "cursor-pointer"
                    : ""
                }`}
                onClick={() => {
                  handleUpdateRole(member);
                  setUpdateRoleDrawerOpen(true);
                }}
              >
                {member.account_role}
              </TableCell>
              <TableCell
                className={`text-[#667085] ${
                  selectedAccount.account_role === "owner"
                    ? "cursor-pointer"
                    : ""
                }`}
                onClick={() => {
                  handleUpdateRole(member);
                  setUpdateRoleDrawerOpen(true);
                }}
              >
                {new Date(member.created_at).toLocaleString()}
              </TableCell>

              <TableCell>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteMember(member)}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {deleteConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-4 rounded-md">
            <h3 className="text-lg font-semibold mb-4">Confirm Delete</h3>
            <p>Are you sure you want to delete this member?</p>
            <div className="flex justify-end mt-4">
              <Button
                onClick={() => setDeleteConfirmation(false)}
                className="mr-4"
              >
                Cancel
              </Button>
              <Button
                onClick={handleConfirmDelete}
                className="bg-red-500 text-white"
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Teams;
