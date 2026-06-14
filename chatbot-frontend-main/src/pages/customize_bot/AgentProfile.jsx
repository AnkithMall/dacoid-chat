import React, { useState } from 'react';
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import axios from 'axios';
import { useAuth } from '../../components/AuthProvider';
import { handleUploadAndGetUrl } from "../../supabaseClient";


const AgentProfile = () => {
  const session = useAuth()
  const [agentDetails, setAgentDetails] = useState({
    name: 'Agent Name',
    role: 'Agent Role',
    avatar: 'https://img.freepik.com/free-vector/user-circles-set_78370-4704.jpg?t=st=1731188904~exp=1731192504~hmac=964e3585f4a4aa21e38b9f7ea9de0f9e0f4540241a1274f0020a60661226cd24&w=740', // Default avatar or placeholder
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [avatar,setAvatar] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        // 10MB size limit
        setError('File size exceeds 10MB. Please select a smaller file.');
        return;
      }
      setError('');
      setAvatar(file)

      // Preview the selected image
      const reader = new FileReader();
      reader.onload = (event) => {
        setAgentDetails((prevDetails) => ({
          ...prevDetails,
          avatar: event.target.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setAgentDetails((prevDetails) => ({
      ...prevDetails,
      [name]: value,
    }));
  };

  const handleUpdate = async () => {
    setLoading(true);
    try {
      console.log("session",session);
      
      console.log("agent details ",{...agentDetails,id:session.user.user.id});
      
      const avatarUrl = await handleUploadAndGetUrl(avatar, "agent-photos") ;

      const payload = {...agentDetails,avatar:avatarUrl}
      console.log("Payload ",payload);
      
      // Send updated details to the backend
      const response = await axios.post(`/settings/${session.selectedAccount.account_id}/agent`, agentDetails,{
        headers: {
          'Authorization': `Bearer ${session.user.access_token}`,
          'Content-Type': 'application/json',
        },
      });
      console.log('Update response:', response);
      setLoading(false);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update agent details:', error);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto p-6 space-y-6 bg-white rounded-md shadow-md">
      <div className="flex items-center space-x-4">
        <img
          src={agentDetails.avatar}
          alt="Agent Avatar"
          className="w-20 h-20 rounded-full border"
        />
        <div>
          <h2 className="text-xl font-semibold">{agentDetails.name}</h2>
          <p className="text-gray-600">{agentDetails.role}</p>
        </div>
      </div>
      
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogTrigger asChild>
          <Button className="bg-blue-600 text-white" onClick={() => setIsEditing(true)}>
            Edit Profile
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Edit Your Profile</DialogTitle>
          <div className="space-y-4">
            <label className="block">
              <span className="text-gray-700">Name</span>
              <Input
                name="name"
                value={agentDetails.name}
                onChange={handleInputChange}
                className="mt-1 block w-full"
              />
            </label>
            <label className="block">
              <span className="text-gray-700">Role</span>
              <Input
                name="role"
                value={agentDetails.role}
                onChange={handleInputChange}
                className="mt-1 block w-full"
              />
            </label>
            <label className="block">
              <span className="text-gray-700">Avatar</span>
              <Input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="mt-1 block w-full"
              />
            </label>
            {error && <p className="text-red-600 text-sm">{error}</p>}
          </div>
          <DialogFooter>
            <Button disabled={loading} onClick={handleUpdate}>
              {loading ? 'Updating...' : 'Save Changes'}
            </Button>
            <Button variant="secondary" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AgentProfile;
