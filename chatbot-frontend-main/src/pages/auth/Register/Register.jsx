import { useState, useEffect, useRef } from "react";
import { Link, Navigate, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import axios from "@/api/axios";
import { BsFillInfoCircleFill } from "react-icons/bs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Check, X } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { supabase } from "@/supabaseClient"; // Import Supabase Client
import { RiEyeLine, RiEyeOffLine } from "react-icons/ri";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "../../../components/AuthProvider";

// Validation Regular Expressions
const USER_REGEX = /^[A-z][A-z0-9-_]{3,23}$/;
const EMAIL_REGEX = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/;
const PWD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%]).{8,24}$/;
const REGISTER_URL = "/register";

const Register = () => {
  const PASSWORD_REQUIREMENTS = [
    { regex: /.{8,24}/, label: "Between 8 and 24 characters" },
    { regex: /[A-Z]/, label: "Contains uppercase letter" },
    { regex: /[a-z]/, label: "Contains lowercase letter" },
    { regex: /[0-9]/, label: "Contains number" },
    { regex: /[!@#$%]/, label: "Contains special character (!@#$%)" },
  ];

  //const navigate = useNavigate();
  const { toast } = useToast();
  const errRef = useRef();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const [success, setSuccess] = useState(false);
  const [showValidation, setShowValidation] = useState(false);

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Validation States
  const [validEmail, setValidEmail] = useState(false);
  const [emailFocus, setEmailFocus] = useState(false);
  const [validPwd, setValidPwd] = useState(false);
  const [pwdFocus, setPwdFocus] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();
  const [referralCode, setReferralCode] = useState("");
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);

  useEffect(() => {
    setValidEmail(EMAIL_REGEX.test(email));
  }, [email]);

  useEffect(() => {
    setValidPwd(PWD_REGEX.test(pwd));
  }, [pwd]);

  useEffect(() => {
    setErrMsg("");
  }, [firstName, lastName, email, pwd]);

  useEffect(() => {
    // Check for referral code in URL
    const code = searchParams.get('ref');
    if (code) {
      setReferralCode(code);
      toast({
        title: "Referral code applied",
        description: `Using referral code: ${code}`,
      });
    }
  }, [searchParams, toast]);

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validEmail || !validPwd) {
      setErrMsg("Invalid Entry");
      return;
    }
    setLoading(true);
    console.log("Initiating user signup...");

    try {
      // 1. Sign up the user using Supabase Auth
      const { data, error } = await supabase.auth.signUp({
        email: email,
        password: pwd,
        options: {
          data: { full_name: `${firstName} ${lastName}` }
        }
      });

      if (error) {
        console.error("Supabase signup error:", error);
        toast({
          variant: "destructive",
          title: "Signup Failed",
          description: error.message,
        });
        setErrMsg(error.message);
        setLoading(false);
        return; // Stop if signup fails
      }

      if (data?.user) {
        console.log("User signed up successfully:", data.user);

        // 2. If signup is successful and there's a referral code, process the referral via backend endpoint
        if (referralCode) {
          console.log(`Attempting to process referral for new user ${data.user.id} with code ${referralCode} via backend.`);
          try {
            // Call the backend endpoint to process the referral
            const processResponse = await axios.post('/referrals/process', {
              referredId: data.user.id, // The newly created user's ID
              referralCode: referralCode, // The code from the URL
            });

            if (processResponse.data.success) {
              console.log("Referral processed successfully via backend:", processResponse.data.message);
              // Optionally show a success toast for the referral processing outcome
              // (Note: The reward is given on email confirmation, not here)
              // toast({
              //   title: "Referral Linked",
              //   description: processResponse.data.message,
              // });
            } else {
               console.warn("Referral processing reported non-success via backend:", processResponse.data.message);
               // Log the non-success case, but don't block signup flow
              //  toast({
              //   variant: "destructive",
              //   title: "Referral Issue",
              //   description: processResponse.data.message,
              // });
            }
          } catch (referralProcessError) {
            console.error("Error calling /referrals/process backend endpoint:", referralProcessError);
            // Log the error, but do NOT block signup flow if referral processing fails
            // toast({
            //   variant: "destructive",
            //   title: "Referral Error",
            //   description: "Could not process referral at this time.",
            // });
          }
        }

        // 3. Notify user to check email and redirect
        toast({
          variant: "success",
          title: "Success!",
          description: "Please check your email to confirm your account before logging in.",
        });
        setSuccess(true);
        // Clear form fields (optional)
        setFirstName("");
        setLastName("");
        setEmail("");
        setPwd("");
        setReferralCode(""); // Clear referral code from state after processing attempt

        // Add a delay before redirecting to give users time to read messages
        await delay(3000);
        navigate("/login");

      } else {
          // This case should ideally not happen if error is null, but good for safety
           toast({
              variant: "destructive",
              title: "Signup Failed",
              description: "User data not received after signup.",
            });
           setErrMsg("User data not received after signup.");
      }

    } catch (error) {
      // Catch any unexpected errors during the main try block
      console.error("Unexpected signup error:", error);
      toast({
        variant: "destructive",
        title: "Signup Failed",
        description: error.message || "An unexpected error occurred during registration.",
      });
      setErrMsg(error.message || "Registration Failed");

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
    return url;
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    console.log("Authenticationg with Google...");
    setErrMsg(""); // Clear previous errors

    try {
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                // Pass referral code in redirectTo if available for OAuth flow
                // Note: Capturing referral codes with OAuth might require storing
                // the code in localStorage before redirecting for OAuth and retrieving
                // it in the callback route after the user's session is established.
                // The current approach attempts to pass it as a query param to the final redirect.
                redirectTo: referralCode ? `${getURL()}chatbot?ref=${referralCode}` : `${getURL()}chatbot`,
            },
        });

        if (error) {
            console.error("Google auth error:", error);
            toast({
                variant: "destructive",
                title: "Authentication Failed",
                description: error.message,
            });
             setErrMsg(error.message);
        } else {
            console.log("auth with Google initiated:", data);
             // Referral processing for OAuth users would need to happen
             // in the callback route or once the user's session is established.
        }

    } catch (error) {
        console.error("Unexpected Google auth error:", error);
         toast({
              variant: "destructive",
              title: "Authentication Failed",
              description: error.message || "An unexpected error occurred during Google authentication.",
            });
         setErrMsg(error.message || "Google authentication failed.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="w-full">
      {user ? (
        navigate("/chatbot")
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="mb-8 text-start">
            <h2 className="text-2xl font-semibold text-[#4C4D4F] font-inter">
              Get AI driven Chatbot
            </h2>
            <p className="text-[#4C4D4F] mt-2 text-base">
              AI to optimize production, reduce costs, and enhance efficiency
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="first-name" className="text-[#4C4D4F]">
                First name
              </Label>
              <Input
                id="first-name"
                placeholder="Enter your first name"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="mt-1 text-black bg-[#F1F4F5]"
              />
            </div>
            <div>
              <Label htmlFor="last-name" className="text-[#4C4D4F]">
                Last name
              </Label>
              <Input
                id="last-name"
                placeholder="Enter your last name"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="mt-1 text-black bg-[#F1F4F5]"
              />
            </div>
          </div>

          <div>
            <Label
              htmlFor="email"
              className="flex items-center gap-2 text-[#4C4D4F]"
            >
              Email
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <BsFillInfoCircleFill className="text-gray-400 bg-[#F1F4F5]" />
                  </TooltipTrigger>
                  <TooltipContent>
                    Must be a valid email address.
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="user@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 text-black bg-[#F1F4F5]"
            />
          </div>

          <div>
            <Label
              htmlFor="password"
              className="flex items-center gap-2 text-[#4C4D4F]"
            >
              Password
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <BsFillInfoCircleFill className="text-gray-400" />
                  </TooltipTrigger>
                  <TooltipContent>
                    8-24 characters, must include uppercase, lowercase, number,
                    and a special character.
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
            <div className="relative">
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={pwd}
                  onChange={(e) => {
                    setPwd(e.target.value);
                    setShowValidation(true);
                  }}
                  className="mt-1 bg-[#F1F4F5] text-black pr-10"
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
              {showValidation && (
                <div className="text-sm">
                  {PASSWORD_REQUIREMENTS.map((req, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      {req.regex.test(pwd) ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <X className="h-4 w-4 text-red-500" />
                      )}
                      <span
                        className={
                          req.regex.test(pwd)
                            ? "text-green-500"
                            : "text-red-500"
                        }
                      >
                        {req.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {referralCode && (
            <div>
              <Label htmlFor="referral-code" className="text-[#4C4D4F]">
                Referral Code
              </Label>
              <Input
                id="referral-code"
                value={referralCode}
                disabled
                className="mt-1 text-[#9B9C9E] bg-[#F1F4F5]"
              />
            </div>
          )}

          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            disabled={!validEmail || !validPwd || loading}
          >
            {loading ? (
              <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-white" />
            ) : (
              <span className="text-sm">Create account</span>
            )}
          </Button>

          {errMsg && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                <p ref={errRef}>{errMsg}</p>
              </AlertDescription>
            </Alert>
          )}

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
            Sign up with Google
          </Button>

          <div className="pb-4 text-start text-xs text-[#667085] border-b">
            By clicking "Create account" above, you acknowledge that you have
            read, understood, and agree with Chatbot's{" "}
            <Link to={"/privacy-policy"} className="underline">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link to={"/terms-of-service"} className="underline">
              Terms Of Service
            </Link>
          </div>

          <div className="flex justify-between items-center px-1 text-sm text-[#667085]">
            Already have an account?
            <Link to="/login" className="underline">
              <Button variant="ghost" className="bg-gray-300 text-[#667085]">
                Log in
              </Button>
            </Link>
          </div>
        </form>
      )}
    </div>
  );
};

export default Register;
