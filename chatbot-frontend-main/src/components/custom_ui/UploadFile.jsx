import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import axios from "@/api/axios";
import { useToast } from "@/hooks/use-toast"
const UploadFile = ({ asst_id, vector_store , session}) => {
  const { toast } = useToast()
  const [uploadedFile, setUploadedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [vectorStore, setVectorStore] = useState(vector_store);
  const [fileLoading, setFileLoading] = useState(false);

  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
  const MAX_FILE_COUNT = 5; // Limit the number of files to 5

  useEffect(() => {
    if (vector_store) {
      setVectorStore(vector_store); // Set vector store from props
    }
  }, [vector_store]);

  const handleFileUpload = async () => {
    setLoading(true);
    if (!uploadedFile) {
      console.log("No file selected");
      setLoading(false);
      return;
    }

    const files = Array.from(uploadedFile);
    if (files.length > MAX_FILE_COUNT) {
      console.error(`You can only upload up to ${MAX_FILE_COUNT} files.`);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: `You can only upload up to ${MAX_FILE_COUNT} files.`,
      })
      setLoading(false);
      return;
    }

    const oversizedFiles = files.filter((file) => file.size > MAX_FILE_SIZE);
    if (oversizedFiles.length > 0) {
      console.error("One or more files exceed the maximum size of 10MB.");
      toast({
        variant:"destructive",
        title: "Uh oh! Something went wrong.",
        description: "One or more files exceed the maximum size of 10MB.",
      })
      setLoading(false);
      return;
    }

    const formData = new FormData();
    files.forEach((file) => formData.append("file", file));

    try {
      const response = await axios.post(`/bot/${asst_id}/upload/file`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          'Authorization': `Bearer ${session.user.access_token}`
        },
      });

      if (response.status === 201) {
        console.log("File uploaded successfully:", response.data);
        toast({
          title: "Success",
          description: "File uploaded successfully",
        })
        setVectorStore(response.data.updatedVectorStore); // Update vector store from response
      } else {
        toast({
          variant:"destructive",
          title: "Uh oh! Something went wrong.",
          description: `File upload failed: ${response.statusText}`,
        })
        console.error("File upload failed:", response.statusText);
      }
    } catch (error) {
      toast({
        variant:"destructive",
        title: "Uh oh! Something went wrong.",
        description: `Error uploading file: ${error.message}`,
      })
      console.error("Error uploading file:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteFile = async (fileId) => {
    setFileLoading(true);
    try {
      const response = await axios.delete(`/bot/${asst_id}/${vectorStore.id}/${fileId}`,{
        headers: {
            'Authorization': `Bearer ${session.user.access_token}`
        }
    });
      console.log("File deleted successfully");
      setVectorStore(response.data.updatedVectorStore); // Update vector store from response
    } catch (error) {
      console.error("Error deleting file:", error);
    } finally {
      setFileLoading(false);
    }
  };

  const handleDeleteVectorStore = async () => {
    try {
      await axios.delete(`/bot/${asst_id}/${vectorStore.id}`,{
        headers: {
            'Authorization': `Bearer ${session.user.access_token}`
        }
    });
      console.log("Vector store deleted successfully");
      setVectorStore(null); // Clear vector store data
    } catch (error) {
      console.error("Error deleting vector store:", error);
    }
  };

  return (
    <div className="grid w-full max-w-sm items-center gap-1.5">
      <Label htmlFor="file">File</Label>
      <Input id="file" type="file" onChange={(e) => setUploadedFile(e.target.files)} />
      <Button
        type="button"
        className="bg-button_primary mt-4 hover:bg-blue-700 text-white flex flex-row gap-2"
        onClick={handleFileUpload}
        disabled={loading}
      >
        {loading ? (
          <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white"></div>
        ) : (
          "Upload File"
        )}
      </Button>

      {vectorStore && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold">Vector Store: {vectorStore.name}</h3>
          <ul>
            {vectorStore.files.map((file) => (
              <li key={file.file_id} className="flex justify-between items-center">
                <span>{file.file_name}</span>
                <span>{file.file_id}</span>
                <Button
                  className="bg-red-500 hover:bg-red-600 text-white"
                  onClick={() => handleDeleteFile(file.file_id)}
                  disabled={fileLoading}
                >
                  {fileLoading ? "Loading..." : "Delete"}
                </Button>
              </li>
            ))}
          </ul>
          <Button
            className="bg-red-600 hover:bg-red-700 text-white mt-4"
            onClick={handleDeleteVectorStore}
          >
            Delete Vector Store
          </Button>
        </div>
      )}
    </div>
  );
};

export default UploadFile;
