import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";

function FileDropZone({ onDrop, disabled }) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/gif": [".gif"],
      "image/svg+xml": [".svg"],
    },
    maxSize: 10 * 1024 * 1024, // 10MB limit
  });

  return (
    <div
      {...getRootProps()}
      className="border border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-gray-400 transition bg-gray-50"
   >
      <input {...getInputProps()} disabled={disabled} />
      <UploadCloud className="w-8 h-8 text-gray-500 mb-2" />
      <p className="text-sm text-gray-700">
        <span className="font-semibold">Click to upload</span> or{" "}
        <span className="text-blue-500">drag and drop</span>
      </p>
      <p className="text-xs text-gray-500">SVG, PNG, JPG, or GIF (max. 800×400px)</p>
    </div>
  );
}

export default FileDropZone
