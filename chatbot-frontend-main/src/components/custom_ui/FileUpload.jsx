import React, { useEffect, useState, useRef } from "react";
import { Upload, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import axios from "@/api/axios";

const FileUpload = ({ asst_id, session, disabled = false }) => {
  const fileInputRef = useRef(null); // Create a ref for the file input

  const SUPPORTED_FORMATS = [
    "c", "cpp", "css", "csv", "doc", "docx", "gif", "go", "html", "java", 
    "jpeg", "jpg", "js", "json", "md", "pdf", "php", "pkl", "png", "pptx", 
    "py", "rb", "tar", "tex", "ts", "txt", "webp", "xlsx", "xml", "zip"
  ];
  const isSupportedFileType = (file) => {
    const extension = file.name.split('.').pop().toLowerCase();
    return SUPPORTED_FORMATS.includes(extension);
  };
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fileLoading, setFileLoading] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState([]);

  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  const MAX_FILE_COUNT = 5;

  useEffect(() => {
    // Fetch uploaded files when component mounts or asst_id changes
    if (asst_id && session?.user?.access_token) {
      fetchUploadedFiles();
    } else {
        // Clear files if asst_id or session is not available
        setUploadedFiles([]);
    }
  }, [asst_id, session]); // Depend on asst_id and session

  const fetchUploadedFiles = async () => {
    if (!asst_id || !session?.user?.access_token) return; // Ensure asst_id and session are available

    try {
      // Assuming provider is 'openai' based on previous code context
      const provider = 'openai'; 
      const response = await axios.get(`/ai-services/${provider}/assistants/${asst_id}/files`, {
        headers: {
          Authorization: `Bearer ${session.user.access_token}`,
        },
      });
      if (response.data) {
        setUploadedFiles(response.data);
      }
    } catch (error) {
      console.error('Error fetching files:', error);
      toast({
        variant: "destructive",
        title: "Failed to load files",
        description: error.message || "An error occurred while fetching files.",
      });
    }
  };

  const handleFileSelect = async (event) => {
    if (!event.target.files) return;
    const files = Array.from(event.target.files);

    if (files.length > MAX_FILE_COUNT) {
      toast({
        variant: "destructive",
        title: "Limit Exceeded",
        description: `You can upload up to ${MAX_FILE_COUNT} files.`,
      });
      // Clear the input value to allow selecting the same files again
      if (fileInputRef.current) {
          fileInputRef.current.value = '';
      }
      return;
    }

    const oversizedFiles = files.filter((file) => file.size > MAX_FILE_SIZE);
    if (oversizedFiles.length > 0) {
      toast({
        variant: "destructive",
        title: "File Too Large",
        description: "Each file must be under 10MB.",
      });
       // Clear the input value to allow selecting the same files again
       if (fileInputRef.current) {
          fileInputRef.current.value = '';
      }
      return;
    }

    const unsupportedFiles = files.filter((file) => !isSupportedFileType(file));
    if (unsupportedFiles.length > 0) {
      toast({
        variant: "destructive",
        title: "Unsupported File Type",
        description: `Only these formats are allowed: ${SUPPORTED_FORMATS.join(", ")}`,
      });
       // Clear the input value to allow selecting the same files again
       if (fileInputRef.current) {
          fileInputRef.current.value = '';
      }
      return;
    }

    // Automatically upload files when selected
    await handleUpload(files);
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    const files = Array.from(event.dataTransfer.files);

    if (files.length > MAX_FILE_COUNT) {
      toast({
        variant: "destructive",
        title: "Limit Exceeded",
        description: `You can upload up to ${MAX_FILE_COUNT} files.`,
      });
      return;
    }

    const oversizedFiles = files.filter((file) => file.size > MAX_FILE_SIZE);
    if (oversizedFiles.length > 0) {
      toast({
        variant: "destructive",
        title: "File Too Large",
        description: "Each file must be under 10MB.",
      });
      return;
    }

    // Automatically upload files when dropped
    await handleUpload(files);
  };

  const handleUpload = async (files) => {
    if (files.length === 0) {
      toast({
        variant: "destructive",
        title: "No Files Selected",
        description: "Please select files to upload.",
      });
      return;
    }

    setLoading(true);
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));

    try {
      const provider = 'openai'; // Assuming provider is 'openai'
      const response = await axios.post(`/ai-services/${provider}/assistants/${asst_id}/upload/files`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${session.user.access_token}`,
        },
      });

      if (response.status === 201) {
        console.log("File uploaded successfully:", response.data);
        // The backend now returns uploadedFiles info, update state directly
        if (response.data.uploadedFiles) {
            // Append new files to the existing list
            setUploadedFiles(prev => [...prev, ...response.data.uploadedFiles]);
        }
        toast({
          title: "Upload Successful",
          description: "Files uploaded successfully.",
        });
         // Clear the input value after successful upload
         if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
      } else {
         // Handle cases where status is not 201 but not an error
         toast({
            variant: "destructive",
            title: "Upload Failed",
            description: response.data?.message || "An unexpected error occurred during upload.",
          });
      }
    } catch (error) {
        console.error('Upload error:', error);
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description: error.message || "An error occurred while uploading.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteFile = async (fileId) => {
    setFileLoading(fileId);
    try {
      const provider = 'openai'; // Assuming provider is 'openai'
      const response = await axios.delete(`/ai-services/${provider}/assistants/${asst_id}/files/${fileId}`, {
        headers: {
          Authorization: `Bearer ${session.user.access_token}`,
        },
      });
      
      if (response.status === 200) {
        // Remove the deleted file from the local state by filtering
        setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
        toast({
          title: "File Deleted",
          description: "File has been successfully deleted.",
        });
        // Clear the input value after successful deletion
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
      } else {
        toast({
           variant: "destructive",
           title: "Deletion Failed",
           description: response.data?.message || "An unexpected error occurred during deletion.",
         });
      }
    } catch (error) {
        console.error('Deletion error:', error);
      toast({
        variant: "destructive",
        title: "Deletion Failed",
        description: error.message || "Error deleting file.",
      });
    } finally {
      setFileLoading('');
    }
  };

  return (
    <div className="w-full max-w-lg">
      {/* Drag and Drop Box */}
      <div
        className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center bg-gray-50 hover:bg-gray-100 transition flex flex-col items-center justify-center cursor-pointer"
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
      >
        <Upload className="text-blue-500 mb-2" size={24} />
        <p className="text-gray-600">Drag and drop files here or</p>
        <label className="text-blue-500 cursor-pointer">
          <input 
            ref={fileInputRef} // Attach the ref to the input element
            type="file" 
            className="hidden" 
            multiple 
            onChange={handleFileSelect}
            disabled={loading || disabled}
          />
          Click to upload
        </label>
        {loading && (
          <div className="mt-2">
            <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-blue-600 mx-auto"></div>
            <p className="text-sm text-gray-500">Uploading...</p>
          </div>
        )}
      </div>

      {/* Uploaded Files Display */}
      {uploadedFiles.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold">Uploaded Files</h3>
          <ul>
            {uploadedFiles.map((file) => (
              <li key={file.id} className="flex justify-between items-center text-sm border-b py-2">
                <span>{file.file_name}</span>
                <Button
                  className="text-red-500 hover:text-red-700 bg-white hover:bg-white shadow-none"
                  onClick={() => handleDeleteFile(file.id)}
                  disabled={fileLoading === file.id}
                >
                  {fileLoading === file.id ? "Deleting..." : <Trash size={16} />}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
