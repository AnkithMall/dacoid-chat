// src/components/Header.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../components/AuthProvider';
import { supabase } from '../supabaseClient';
import AccountSelector from '../components/custom_ui/AccountSelector';

const Header = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    let { error } = await supabase.auth.signOut();
    if (error) {
      console.error(error);
    } else {
      navigate('/login');
    }
  };

  return (
    <header className="bg-white text-[#007AFF] shadow-md p-4">
      <div className="container mx-auto flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="text-2xl font-semibold hover:text-gray-300">
          ChatBot
        </Link>


        {/* User Actions */}
        <div className="flex items-center space-x-4">
        {/* Navigation Links */}
        <nav className="space-x-6 text-sm md:text-base">
          <Link to="/chatbot" className="hover:text-gray-300">
            Chatbots
          </Link>
          <Link to="/agent" className="hover:text-gray-300">
            Agents
          </Link>
          <Link to="/teams" className="hover:text-gray-300">
            Teams
          </Link>
          <Link to="/customize" className="hover:text-gray-300">
            Customize
          </Link>
          <Link to="/canned-messages" className="hover:text-gray-300">
            Canned Messages
          </Link>
        </nav>
          <AccountSelector />
          {user ? (
            <button
              onClick={handleLogout}
              className="bg-red-500 px-3 py-1 rounded hover:bg-red-600 transition duration-150 text-white"
            >
              Logout
            </button>
          ) : (
            <Link to="/login" className="bg-blue-500 px-3 py-1 rounded hover:bg-blue-600 transition duration-150">
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
