import React from "react";
import { EllipsisVertical } from "lucide-react";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/ui/menubar";

const DisplayThreads = ({
  threads,
  selectedThread,
  handleSelectThread,
  handleDeleteThread,
}) => {
  const formatRelativeTime = (dateString) => {
    const now = new Date();
    const creationDate = new Date(dateString);
    const diffInMilliseconds = now - creationDate;
    const diffInMinutes = Math.floor(diffInMilliseconds / (1000 * 60));
    const diffInHours = Math.floor(diffInMilliseconds / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMilliseconds / (1000 * 60 * 60 * 24));

    // Format the full date for tooltip
    const fullDateFormat = creationDate.toLocaleString("en-US", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    // Determine relative time display
    let relativeTime;
    if (diffInMinutes < 60) {
      relativeTime = `${diffInMinutes} min${
        diffInMinutes !== 1 ? "s" : ""
      } ago`;
    } else if (diffInHours < 24) {
      relativeTime = `${diffInHours} hour${diffInHours !== 1 ? "s" : ""} ago`;
    } else if (diffInDays === 1) {
      relativeTime = "Yesterday";
    } else {
      relativeTime = creationDate.toLocaleDateString(navigator.language, {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }

    return { relativeTime, fullDateFormat };
  };

  return threads.map((thread) => (
    <div
      key={thread._id}
      className={`card w-full py-2 px-2 flex flex-row justify-center items-center gap-2 cursor-pointer border-b ${
        thread._id === selectedThread?._id
          ? "bg-blue-50 border-l-2 border-l-blue-500"
          : "bg-white"
      }`}
    >
      <div
        className="w-full overflow-hidden"
        onClick={() => handleSelectThread(thread)}
      >
        <h3 className="text-text_primary flex justify-between font-medium text-[13px]">
          {thread.lead_name || "Unknown"}
          {thread.creation_date && (
            <div
              className="text-text_gray font-medium text-[13px]"
              title={formatRelativeTime(thread.creation_date).fullDateFormat}
            >
              {formatRelativeTime(thread.creation_date).relativeTime}
            </div>
          )}
        </h3>
        <span className="text-text_gray font-medium text-[12px]">
          Status: {thread.status || "Unknown"}
        </span>
        <p className="text-text_gray font-medium text-[12px]">
          {thread.messages && thread.messages.length > 0
            ? thread.messages[thread.messages.length - 1].content.slice(0, 30)
            : "No messages yet"}
          ...
        </p>
      </div>
      <div className="flex flex-col items-center gap-1">
        {/* Three Dots (Menubar) */}
        <Menubar className="bg-transparent border-none shadow-none pb-3">
          <MenubarMenu>
            <MenubarTrigger className="p-0 m-0">
              <EllipsisVertical className="h-5 w-5 text-slate-400" />
            </MenubarTrigger>
            <MenubarContent>
              <MenubarItem onClick={() => handleDeleteThread(thread)}>
                Delete
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>

        {/* Star Icon (Only if thread is starred) */}
        {thread.starred && (
          <img src="./icons/star.svg" alt="Starred" className="h-4 w-4" />
        )}
      </div>
    </div>
  ));
};

export default DisplayThreads;
