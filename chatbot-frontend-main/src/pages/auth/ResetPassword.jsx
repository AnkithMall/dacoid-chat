import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/supabaseClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Check, X } from "lucide-react";
import { RiEyeLine, RiEyeOffLine } from "react-icons/ri";

const PWD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%]).{8,24}$/;

const PASSWORD_REQUIREMENTS = [
  { regex: /.{8,24}/, label: "Between 8 and 24 characters" },
  { regex: /[A-Z]/, label: "Contains uppercase letter" },
  { regex: /[a-z]/, label: "Contains lowercase letter" },
  { regex: /[0-9]/, label: "Contains number" },
  { regex: /[!@#$%]/, label: "Contains special character (!@#$%)" },
];

export default function ResetPassword() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  // Password validation states
  const [validPassword, setValidPassword] = useState(false);
  const [passwordMatch, setPasswordMatch] = useState(false);
  const [showValidation, setShowValidation] = useState(false);

  // Check password requirements
  useEffect(() => {
    const result = PWD_REGEX.test(newPassword);
    setValidPassword(result);
    setPasswordMatch(newPassword === confirmPassword && newPassword !== "");
  }, [newPassword, confirmPassword]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validPassword) {
      setErrorMessage("Please ensure all password requirements are met");
      return;
    }

    if (!passwordMatch) {
      setErrorMessage("Passwords do not match");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const { data, error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        setErrorMessage(
          error.message || "Failed to reset password. Please try again."
        );
      } else {
        setSuccessMessage("Password has been reset successfully!");
        // Redirect to login page after 2 seconds
        setTimeout(() => {
          navigate("/login");
        }, 2000);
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
                Reset Password
              </h2>
              <p className="text-[#4C4D4F] mt-2 text-sm sm:text-base">
                Enter your new password below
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
              <Label
                htmlFor="newPassword"
                className="text-[#4C4D4F] text-sm sm:text-base"
              >
                New Password*
              </Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                onFocus={() => setShowValidation(true)}
                className="mt-1 text-[#9B9C9E] bg-[#F1F4F5] text-sm sm:text-base p-2 sm:p-3"
                required
              />

              {showValidation && (
                <div className="mt-2 space-y-2">
                  {PASSWORD_REQUIREMENTS.map((requirement, index) => {
                    const isValid = requirement.regex.test(newPassword);
                    return (
                      <div
                        key={index}
                        className={`flex items-center space-x-2 text-sm ${
                          isValid ? "text-green-600" : "text-gray-500"
                        }`}
                      >
                        {isValid ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <X className="w-4 h-4" />
                        )}
                        <span>{requirement.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="confirmPassword"
                className="text-[#4C4D4F] text-sm sm:text-base"
              >
                Confirm Password*
              </Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1 text-[#9B9C9E] bg-[#F1F4F5] text-sm sm:text-base p-2 sm:p-3 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showConfirmPassword ? (
                    <RiEyeOffLine className="h-5 w-5" />
                  ) : (
                    <RiEyeLine className="h-5 w-5" />
                  )}
                </button>
              </div>
              {confirmPassword && (
                <div
                  className={`flex items-center space-x-2 text-sm ${
                    passwordMatch ? "text-green-600" : "text-red-500"
                  }`}
                >
                  {passwordMatch ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                  <span>
                    {passwordMatch
                      ? "Passwords match"
                      : "Passwords do not match"}
                  </span>
                </div>
              )}
            </div>

            <Button
              type="submit"
              className="w-full text-white text-sm sm:text-base py-2 sm:py-3"
              disabled={loading || !validPassword || !passwordMatch}
            >
              {loading ? "Resetting..." : "Reset Password"}
            </Button>

            <Button
              type="button"
              variant="ghost"
              onClick={() => navigate("/login")}
              className="text-[#222222] bg-gray-200 mt-2 text-sm sm:text-base w-full sm:py-3"
            >
              Skip and go to login
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
