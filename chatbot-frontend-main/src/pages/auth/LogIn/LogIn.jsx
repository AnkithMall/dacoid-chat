import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRef, useState, useContext } from "react";
import { supabase } from "@/supabaseClient";
import axios from "@/api/axios";
const LOGIN_URL = "/login";
import { RiEyeLine, RiEyeOffLine } from "react-icons/ri";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { useAuth } from "../../../components/AuthProvider";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const emailRef = useRef();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setErrorMessage(""); // Clear any previous errors

    try {
      console.log("Attempting login with email:", email);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      console.log("Login response:", { data, error });

      if (error) {
        console.error("Login error details:", error);
        setErrorMessage(error.message || "Failed to login. Please try again.");
      } else if (!data?.user) {
        console.error("No user data received");
        setErrorMessage("No user data received. Please try again.");
      } else {
        console.log("Login successful, user:", data.user);
        navigate("/chatbot");
      }
    } catch (err) {
      console.error("Unexpected error during login:", err);
      setErrorMessage("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getURL = () => {
    let url = import.meta.env.VITE_FRONTEND_DEPLOY_DOMAIN;
    // Make sure to include `https://` when not localhost.
    url = url.startsWith("http") ? url : `https://${url}`;
    // Make sure to include a trailing `/`.
    url = url.endsWith("/") ? url : `${url}/`;
    console.log("Redirect URL:", url);
    //alert(url)
    return url;
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    console.log("Authenticationg with Google...");
    const redirectURL = getURL() + "chatbot";
    console.log("Redirect URL:", redirectURL);

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectURL,
      },
    });
    console.log("auth with Google ", data);
    setLoading(false);
  };

  return (
    <div className="w-full">
      {user ? (
        navigate("/chatbot")
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="mb-8 text-start">
            <h2 className="text-2xl font-semibold text-[#4C4D4F] font-inter">
              Welcome Back
            </h2>
            <p className="text-[#4C4D4F] mt-2 text-base">
              Enter your details below to sign in to your account
            </p>
          </div>

          <div>
            <Label htmlFor="email" className="text-[#4C4D4F]">
              Email address
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 text-[#000000] bg-[#F1F4F5]"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-[#4C4D4F]">
                Password
              </Label>
              <Link
                to="/forgot-password"
                className="text-sm text-blue-600 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 bg-[#F1F4F5] text-[#000000]"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? (
                  <RiEyeOffLine className="h-4 w-4" />
                ) : (
                  <RiEyeLine className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {errorMessage && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                <p>{errorMessage}</p>
              </AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            disabled={loading}
          >
            {loading ? (
              <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-white" />
            ) : (
              <span className="text-sm">Login</span>
            )}
          </Button>

          <div className="flex items-center w-full my-4">
            <div className="flex-grow border-t border-gray-300"></div>
            <span className="mx-4 text-gray-500">Or</span>
            <div className="flex-grow border-t border-gray-300"></div>
          </div>

          <Button
            variant="outline"
            onClick={handleGoogleAuth}
            className="w-full flex gap-2"
            disabled={loading}
          >
            <img src="/icons/google.svg" alt="google icon" />
            Continue with Google
          </Button>

          <div className="flex justify-between items-center px-1 text-sm text-[#667085]">
            Don't have an account?
            <Link to="/register" className="underline">
              <Button variant="ghost" className="bg-gray-300 text-[#667085]">
                Sign up
              </Button>
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
