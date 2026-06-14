import React, { useState } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const ContactUsForm = ({ trigger }) => {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    message: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form submitted:", formData);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-[90vw] sm:max-w-[500px] lg:max-w-[600px] p-4 sm:p-6 md:p-8 rounded-lg sm:rounded-xl">
        <div className="text-center mb-4 sm:mb-6 md:mb-8">
          <h2 className="text-2xl sm:text-3xl md:text-[2.5rem] font-bold mb-1 sm:mb-2">
            Let's talk
          </h2>
          <p className="text-sm sm:text-base text-gray-500">
            We’d love to hear from you! Feel free to reach out with any
            questions or inquiries.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div>
            <label className="block text-xs sm:text-sm font-medium mb-1 sm:mb-2">
              Full name
            </label>
            <Input
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={(e) =>
                setFormData({ ...formData, fullName: e.target.value })
              }
              className="bg-gray-50 text-sm sm:text-base"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-medium mb-1 sm:mb-2">
              Business email
            </label>
            <Input
              type="email"
              placeholder="user@example.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="bg-gray-50 text-sm sm:text-base"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-medium mb-1 sm:mb-2">
              Phone number (Optional)
            </label>
            <Input
              type="tel"
              placeholder="Your phone number"
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              className="bg-gray-50 text-sm sm:text-base"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-medium mb-1 sm:mb-2">
              Additional information
            </label>
            <Textarea
              placeholder="Type your message"
              className="min-h-[80px] sm:min-h-[100px] bg-gray-50 text-sm sm:text-base"
              value={formData.message}
              onChange={(e) =>
                setFormData({ ...formData, message: e.target.value })
              }
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg sm:rounded-xl py-4 sm:py-5 md:py-6 text-sm sm:text-base"
          >
            Submit
          </Button>

          <p className="text-xs sm:text-sm text-gray-500 mt-2 sm:mt-4 text-center px-2">
            By clicking "Contact us" above, you acknowledge that you have read,
            understood, and agree with Chatbot's{" "}
            <Link to="/privacy-policy" className="text-blue-600 hover:underline text-xs sm:text-sm">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link to="/terms-of-service" className="text-blue-600 hover:underline text-xs sm:text-sm">
              Terms Of Service
            </Link>
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ContactUsForm;