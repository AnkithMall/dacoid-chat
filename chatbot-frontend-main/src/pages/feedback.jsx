import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Upload, Send, MessageSquare, User, Mail, Image as ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import axios from "@/api/axios";

const FeedbackPage = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    feedback: '',
    images: []
  });
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreviews, setImagePreviews] = useState([]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...files]
      }));

      const newPreviews = [];
      files.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          newPreviews.push(reader.result);
          if (newPreviews.length === files.length) {
            setImagePreviews(prev => [...prev, ...newPreviews]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleRemoveImage = (indexToRemove) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, index) => index !== indexToRemove)
    }));
    setImagePreviews(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('feedback', formData.feedback);
      if (formData.images.length > 0) {
        formData.images.forEach(file => {
          formDataToSend.append('images', file);
        });
      }

      const response = await axios.post('/feedback', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        toast({ title: "Success", description: "Feedback sent successfully!" });
        // Reset form
        setFormData({
          name: '',
          email: '',
          feedback: '',
          images: []
        });
        setImagePreviews([]);
      } else {
        throw new Error('Failed to send feedback');
      }
    } catch (error) {
      toast({ variant: "destructive", title: error.response?.data?.message || 'Failed to send feedback. Please try again.' });
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-[#F6F8FA]">
      <div className="h-full overflow-y-auto">
        <div className="container mx-auto px-4 py-8 max-w-3xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2 text-[#171717]">
              Share Your Feedback
            </h1>
            <p className="text-[#8899A8] text-base">
              Help us improve by sharing your thoughts and suggestions
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 transition-all duration-300 hover:shadow-2xl">
            <form onSubmit={handleSubmit} className="space-y-10">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-medium text-[#111928] flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Name
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Your name"
                      required
                      className="h-12 rounded-lg border-[#E6EBF0] focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/20 transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium text-[#111928] flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      Email
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="your.email@example.com"
                      required
                      className="h-12 rounded-lg border-[#E6EBF0] focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/20 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="feedback" className="text-sm font-medium text-[#111928] flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" />
                      Feedback
                    </Label>
                    <Textarea
                      id="feedback"
                      name="feedback"
                      value={formData.feedback}
                      onChange={handleInputChange}
                      placeholder="Share your thoughts..."
                      className="min-h-[150px] rounded-lg border-[#E6EBF0] focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/20 transition-all resize-none"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <Label htmlFor="image" className="text-sm font-medium text-[#111928] flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" />
                  Images (optional)
                </Label>
                <div className="border-2 border-dashed border-[#E6EBF0] rounded-xl p-6 bg-[#F6F8FA] hover:bg-[#F0F2F5] transition-colors">
                  <div className="flex flex-col items-center justify-center gap-4">
                    <Input
                      id="image"
                      name="image"
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageChange}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById('image').click()}
                      className="flex items-center gap-2 px-6 py-3 rounded-lg hover:bg-[#007AFF]/10 hover:text-[#007AFF] transition-all border-[#E6EBF0]"
                    >
                      <Upload className="w-5 h-5" />
                      Upload Images
                    </Button>
                    <p className="text-sm text-[#8899A8]">Drag and drop images here or click to browse</p>
                    
                    {formData.images.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-4 w-full">
                        {imagePreviews.map((preview, index) => (
                          <div key={index} className="relative group">
                            <div className="aspect-square rounded-lg overflow-hidden border border-[#E6EBF0]">
                              <img
                                src={preview}
                                alt={`Preview ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(index)}
                              className="absolute -top-2 -right-2 bg-[#FF4D4F] text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-14 rounded-xl bg-[#007AFF] hover:bg-[#007AFF]/90 text-white font-medium text-lg transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <Send className="w-5 h-5" />
                    Send Feedback
                  </div>
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedbackPage; 