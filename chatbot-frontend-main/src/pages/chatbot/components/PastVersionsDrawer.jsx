import { useState, useEffect } from "react";
import axios from "@/api/axios";
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerClose,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { ClockIcon, XIcon } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { set } from "lodash";

const PastVersionsDrawer = ({ selectedChatbot, token, fetchChatbots }) => {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { toast } = useToast();
  const [restoreLoading, setRestoreLoading] = useState(false);

  useEffect(() => {
    if (selectedChatbot?.asst_id) {
      fetchVersions();
    }
  }, [selectedChatbot]);

  const fetchVersions = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(
        `/bot/${selectedChatbot.asst_id}/version`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setVersions(response.data);
      console.log("RESPONSE: ", response.data);
    } catch (err) {
      setError("Failed to fetch past versions");
    }
    setLoading(false);
  };

  const handleRestoreClick = (version) => {
    setSelectedVersion(version);
    setIsModalOpen(true);
  };

  const handleRestore = (versionId) => async () => {
    setRestoreLoading(true);
    try {
      const response = await axios.post(
        `/bot/${selectedChatbot.asst_id}/version/${versionId}/restore`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log("RESTORE RESPONSE: ", response.data);
      setIsModalOpen(false);

      //   Show toast
      toast({
        title: "Version Restored",
        description: "The selected version has been restored.",
        status: "success",
      });
    } catch (err) {
      console.error("Failed to restore version: ", err);
    }
    setRestoreLoading(false);
    fetchChatbots();
  };
  return (
    <>
      <Drawer direction="right">
        <DrawerTrigger asChild>
          <Button
            disabled={!selectedChatbot?.asst_id}
            className="bg-transparent border-none shadow-none text-[#667085] hover:text-[#3B82F6] hover:bg-[#F6F8FA]"
          >
            <ClockIcon /> Past Versions
          </Button>
        </DrawerTrigger>
        <DrawerContent>
          {/* Header */}
          <div className="create-bot-header flex flex-row justify-between px-5 py-3 items-center border-b-2">
            <span className="text-[#101828] font-bold text-[16px]">
              Past Versions
            </span>
            <DrawerClose asChild>
              <Button className="rounded-full p-2 px-2 py-1 bg-[#FAFBFC] hover:bg-[#F0F0F0] border-[#F0F0F0] border">
                <XIcon className="text-[#101828] w-[8.74px] h-[8.74px]" />
              </Button>
            </DrawerClose>
          </div>

          {/* Content */}
          <div className="p-5">
            {loading ? (
              <p>Loading versions...</p>
            ) : error ? (
              <p className="text-red-500">{error}</p>
            ) : versions.length === 0 ? (
              <p>No past versions available.</p>
            ) : (
              <ul className="space-y-3">
                {versions.map((version, index) => (
                  <li
                    key={index}
                    className="p-3 border rounded-lg bg-gray-100 cursor-pointer hover:bg-gray-200"
                    onClick={() => handleRestoreClick(version)}
                  >
                    <p className="text-sm font-semibold text-[#101828]">
                      Version ID: {version.versionId}
                    </p>
                    {version.isActive && (
                      <p className="text-xs text-green-500">Active Version</p>
                    )}
                    <p className="text-xs text-gray-600">
                      Created At: {new Date(version.createdAt).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </DrawerContent>
      </Drawer>

      {/* Restore Confirmation Modal */}
      {selectedVersion && (
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="flex flex-col max-h-[80vh] overflow-y-auto">
            <DialogTitle>Restore Version</DialogTitle>
            <DialogDescription>
              Are you sure you want to restore this version? This will overwrite
              the current chatbot settings.
            </DialogDescription>

            <div className="flex-1 overflow-y-auto">
              <h2 className="text-lg font-bold text-[#101828]">
                Snapshot Details
              </h2>

              <p className="text-sm text-gray-700">
                <strong>Assistant ID:</strong>{" "}
                {selectedVersion.snapshot.asst_id}
              </p>

              <p className="text-sm text-gray-700">
                <strong>Name:</strong> {selectedVersion.snapshot.name}
              </p>

              <p className="text-sm text-gray-700">
                <strong>Description:</strong>{" "}
                {selectedVersion.snapshot.description}
              </p>

              <p className="text-sm text-gray-700">
                <strong>Bot Model:</strong> {selectedVersion.snapshot.botModel}
              </p>

              <p className="text-sm text-gray-700">
                <strong>First Message:</strong>{" "}
                {selectedVersion.snapshot.firstMessage || "N/A"}
              </p>

              <p className="text-sm text-gray-700">
                <strong>Suggestions:</strong>
              </p>
              <ul className="list-disc ml-5">
                {selectedVersion.snapshot.suggestions?.length > 0 ? (
                  selectedVersion.snapshot.suggestions.map((s, idx) => (
                    <li key={idx} className="text-sm text-gray-700">
                      {s.suggestion || "N/A"}
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-gray-500">No suggestions</li>
                )}
              </ul>
              <p className="text-sm text-gray-700">
                <strong>Params:</strong>
              </p>
              <ul className="list-disc ml-5">
                {selectedVersion.snapshot.params.map((param, idx) => (
                  <li key={idx} className="text-sm text-gray-700">
                    <strong>{param.name}</strong> - {param.description}
                  </li>
                ))}
              </ul>
              <p className="text-sm text-gray-700">
                <strong>Functions:</strong>
              </p>
              <ul className="list-disc ml-5">
                {selectedVersion.snapshot.functions.map((func, idx) => (
                  <li key={idx} className="text-sm text-gray-700">
                    <strong>{func.name}</strong> - {func.description}
                    <p className="text-xs text-gray-600">
                      Type: {func.function_type}, URL:{" "}
                      {func.fields?.url || "N/A"}
                    </p>
                    {func.variables?.length > 0 && (
                      <ul className="list-disc ml-5">
                        {func.variables.map((variable, vIdx) => (
                          <li key={vIdx} className="text-xs text-gray-700">
                            {variable.variableName}:{" "}
                            {variable.variableDescription}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <DialogFooter className="mt-4">
              <Button
                onClick={handleRestore(selectedVersion.versionId)}
                className="bg-blue-500 text-white flex items-center"
                disabled={restoreLoading}
              >
                {restoreLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white mr-2"></div>
                ) : null}
                Confirm Restore
              </Button>
              <DialogClose asChild>
                <Button className="bg-gray-300">Cancel</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};

export default PastVersionsDrawer;
