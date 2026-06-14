import React from "react";

const TranscriptDownload = ({ thread }) => {
  const handleDownload = () => {
    if (!thread || !thread.messages) return;

    const formatDate = (dateString) => {
      const options = {
        weekday: "short",
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
        timeZoneName: "long",
      };
      return new Date(dateString).toLocaleString("en-US", options);
    };

    // Client Details Section
    const clientDetails = `Client Name: ${thread.lead_name}
Client Browser: ${thread.client_details.browser}
Client Device: ${thread.client_details.device}
Client OS: ${thread.client_details.os}
Client IP: ${thread.client_details.ip}
Client Timezone: ${thread.client_details.timezone}\n\n`;

    // Parameters Section
    const parameters = Object.entries(thread.params || {})
      .map(([key, value]) => `${key}: ${value || "N/A"}`)
      .join("\n");

    const paramsSection = parameters
      ? `Parameters:\n${parameters}\n\n`
      : ""; // If params exist, add a heading

    // Messages Section
    const transcript = thread.messages
      .map((msg) => {
        const name = msg.role === "user" ? thread.lead_name : "Agent";
        return `${name} (${formatDate(msg.created_at)}): ${msg.content}`;
      })
      .join("\n\n");

    // Full transcript text
    const fullTranscript = `Chat Transcript\n\n${clientDetails}${paramsSection}${transcript}`;

    // Create and download the file
    const blob = new Blob([fullTranscript], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transcript_${thread.thread_id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return <div onClick={handleDownload} className="cursor-pointer text-blue-600">Download Transcript</div>;
};

export default TranscriptDownload;