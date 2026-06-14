import FileUpload from "@/components/custom_ui/FileUpload";
import { useAuth } from "@/components/AuthProvider";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
const KnowledgeBaseForm = ({
  fetchChatbots,
  DialogClose,
  setIsDialogOpen,
  DrawerClose,
  chatbot,
  setChatbotList,
}) => {
  const session = useAuth();
  const [isFileSearchActive, setIsFileSearchActive] = useState(true);
  return (
    <div className="flex flex-col w-full items-center p-4">
      {/* <div className="file_upload grid w-full max-w-sm items-center gap-1.5">
                <span className="font-gabarito font-medium text-xl">Activate File Search</span>
                <Switch 
                className="h-14 w-24"
                checked={isFileSearchActive}
                onCheckedChange={setIsFileSearchActive}
                />
            </div> */}
      <div className="file_upload grid w-full max-w-sm items-center gap-1.5">
        <span className="font-gabarito font-medium text-xl">File Upload</span>
        <FileUpload
          asst_id={chatbot?.asst_id}
          vector_store={chatbot?.vector_store}
          session={session}
          setChatbotList={setChatbotList}
        />
      </div>
    </div>
  );
};

export default KnowledgeBaseForm;
