import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/supabaseClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

// Email validation regex
const EMAIL_REGEX = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/;

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [validEmail, setValidEmail] = useState(false);
  const [emailFocus, setEmailFocus] = useState(false);

  useEffect(() => {
    setValidEmail(EMAIL_REGEX.test(email));
  }, [email]);

  useEffect(() => {
    setErrorMessage("");
  }, [email]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validEmail) {
      setErrorMessage("Please enter a valid email address");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });

      if (error) {
        setErrorMessage(
          error.message || "Failed to send reset email. Please try again."
        );
      } else {
        setSuccessMessage(
          "Password reset instructions have been sent to your email address."
        );
        setEmail("");
      }
    } catch (err) {
      console.error("Unexpected error during password reset:", err);
      setErrorMessage("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen relative px-4 sm:px-6 md:px-8">
      <Link 
        to={"/"} 
        className="absolute top-0 left-0 w-full lg:w-auto font-anta text-xl sm:text-2xl text-[#4C4D4F] py-4 px-4 sm:px-8 bg-[#F7F8F9] lg:bg-transparent border-b lg:border-none flex items-center"
      >
        DacoidChat
      </Link>
      <div className="w-full h-full min-h-screen flex justify-center items-center pt-16 md:pt-0">
        <div className="-mt-20 w-full max-w-[90%] sm:max-w-md mx-auto">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="mb-6 sm:mb-8 text-start">
              <h2 className="text-xl sm:text-2xl font-semibold text-[#4C4D4F] font-inter">
                Forgot Password
              </h2>
              <p className="text-[#4C4D4F] mt-2 text-sm sm:text-base">
                Enter your email address below and we'll send you a code to log
                in and reset your password
              </p>
            </div>

            {errorMessage && (
              <Alert variant="destructive" className="text-sm sm:text-base">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            )}

            {successMessage && (
              <Alert className="border-green-500 text-green-700 bg-green-50 text-sm sm:text-base">
                <AlertTitle>Success</AlertTitle>
                <AlertDescription>{successMessage}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="text-[#4C4D4F] text-sm sm:text-base">
                Email*
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="user@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setEmailFocus(true)}
                onBlur={() => setEmailFocus(false)}
                className="mt-1 text-[#9B9C9E] bg-[#F1F4F5] text-sm sm:text-base p-2 sm:p-3"
                required
                aria-invalid={!validEmail}
                aria-describedby="emailnote"
              />
            </div>

            <Button
              type="submit"
              className="w-full text-white text-sm sm:text-base py-2 sm:py-3"
              disabled={loading || !validEmail}
            >
              {loading ? "Sending..." : "Send Code"}
            </Button>

            <div className="flex items-center justify-between text-center text-[#4C4D4F] pt-4 border-t gap-4 sm:gap-2 text-sm sm:text-base">
              <span>Remember your password?</span>
              <Link to="/login">
                <Button variant="ghost" className="bg-[#F1F4F5] text-sm sm:text-base px-4 sm:px-6">
                  Login
                </Button>
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
