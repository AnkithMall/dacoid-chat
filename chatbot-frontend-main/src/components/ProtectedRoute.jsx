import React, { useContext } from 'react';
import { AuthContext } from './AuthProvider';  // Ensure the import path is correct
import { Navigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);  // Access the loading state

  if (loading) {
    return <div className="flex justify-center items-center h-screen">
    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
  </div>;  // Show a loading indicator while the session is being checked
  }
  const tokenValidation = async () => {
    const { user, error } = await supabase.auth.getUser();
    if (error || !user){
      console.log("Error in token validation ", error)
      return false;
    }
  }
  console.log("Protected Route user ", user);
  if (!user || !tokenValidation()) {
    return <Navigate to="/login" />;  // Redirect to login if not authenticated
  }
  


  return children;  // If authenticated, render the children
};

export default ProtectedRoute;