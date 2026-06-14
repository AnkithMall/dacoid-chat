// src/pages/SettingsPage.jsx
import React from 'react';
import { useAuth } from '../../components/AuthProvider';
import AgentProfile from './AgentProfile';
import BotSettings from './BotSettings';

const SettingsPage = () => {
  const session = useAuth();
  const {selectedAccount} = useAuth()
  // Check if the user role in the selected account is 'owner' or 'member'
  const isOwner = session.selectedAccount?.account_role === 'owner';
  // console.log("is owner = ",isOwner);

  return (
    <div className="flex justify-center items-center">
      {isOwner ? <BotSettings session={session} selectedAccount={selectedAccount}/> : <AgentProfile />}
    </div>
  );
};

export default SettingsPage;
