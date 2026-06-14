import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const timezoneAbbreviations = {
  "Asia/Kolkata": "IST",
  "America/New_York": "EST",
  "America/Los_Angeles": "PST",
  "Europe/London": "GMT",
  "Europe/Paris": "CET",
  "Asia/Tokyo": "JST",
  "Australia/Sydney": "AEST",
  "Europe/Dublin": "GMT",
  "Asia/Calcutta":"IST"
};

function getTimezoneAbbreviation(timeZone) {
  return timezoneAbbreviations[timeZone] || timeZone;
}


function ParametersAndVariables({ params, variables, selectedThread,botName }) {
  console.log("selectedThread",selectedThread)
  return (
    <div className="col-span-2 h-[calc(100vh-57px)] overflow-auto">
      <Tabs defaultValue="parameters">
        <TabsList className="w-full h-[50px] border-b bg-white rounded-none flex justify-start pb-2 px-4 ">
          <TabsTrigger
            value="parameters"
            className="relative text-base data-[state=active]:bg-blue-50 data-[state=active]:shadow-none data-[state=active]:text-blue-700 px-4 py-2"
          >
            Parameters
          </TabsTrigger>

          <TabsTrigger
            value="variables"
            className="relative text-base data-[state=active]:bg-blue-50 data-[state=active]:shadow-none data-[state=active]:text-blue-700 px-4 py-2"
          >
            Variables
          </TabsTrigger>
        </TabsList>

        <TabsContent value="parameters" className="flex flex-col p-4">
          {Object.entries(params || {}).length === 0 ? (
            <div className="text-sm text-slate-500">No parameters to show</div>
          ) : (
            Object.entries(params || {}).map(([key, value], i) => (
              <div key={i} className="flex w-full space-x-2 items-center pb-6">
                <span className="text-slate-500 text-sm font-semibold">
                  {key}:
                </span>
                <span className="max-w-[70vw] px-2 text-sm bg-blue-200 rounded-full text-slate-600 truncate">
                  {value || "N/A"}
                </span>
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="variables" className="flex flex-col p-4">
          {variables?.length === 0 ? (
            <div className="text-sm text-slate-500">No variables to show</div>
          ) : (
            variables?.map((variable, i) => (
              <div key={i} className="flex w-full space-x-2 items-center pb-6">
                {variable?.icon && (
                  <img src={variable.icon} alt="icon" className="h-6 w-6" />
                )}
                <span className="text-slate-500 text-sm">
                  {variable?.name}:
                </span>
                <span className="max-w-[70vw] px-2 text-sm bg-blue-200 rounded-full text-slate-600 truncate">
                  {variable?.value || "N/A"}
                </span>
              </div>
            ))
          )}
        </TabsContent>
      </Tabs>
      <div className="bg-white rounded-lg shadow-md p-2">
        <div className="mb-6 border-b pb-2">
          <h2 className="text-lg font-semibold text-gray-800">Details</h2>
        </div>

        <div className="mb-6 border p-2 rounded-md">
          <h3 className="text-md font-semibold text-gray-700 mb-2">
            General Info
          </h3>
          <ul className="list-none space-y-2">
            <li>
              <span className="font-medium text-gray-600">Visitor:</span>{" "}
              {selectedThread.lead_name}
            </li>
            <li>
              <span className="font-medium text-gray-600">Bot Name:</span>{" "}
              {botName || "N/A"}
            </li>
            <li>
              <span className="font-medium text-gray-600">Timezone:</span>{" "}
              {getTimezoneAbbreviation(selectedThread.client_details?.timezone)}
            </li>
            <li>
              <span className="font-medium text-gray-600">Local Time:</span>{" "}
              {
                new Intl.DateTimeFormat("default", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: true,
                  timeZone: selectedThread.client_details?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
                }).format(new Date())
              }
            </li>

          </ul>
        </div>

        <div className="mb-6 border p-2 rounded-md">
          <h3 className="text-md font-semibold text-gray-700 mb-2">
            Chat Info
          </h3>
          <ul className="list-none space-y-2">
            {/* <li>
                <span className="font-medium text-gray-600">Chat ID:</span> {selectedThread.thread_id}
              </li> */}
            <li>
              <span className="font-medium text-gray-600">Chat Created :</span>
              {new Date(selectedThread.creation_date).toLocaleString(
                navigator.language,
                {
                  year: "numeric",
                  month: "short", // "Jan", "Feb", etc.
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: true, // Ensures AM/PM format
                }
              ) || "N/A"}
            </li>
            <li>
              <span className="font-medium text-gray-600">Status:</span>{" "}
              {selectedThread.status}
            </li>
          </ul>
        </div>

        <div className="mb-6 border p-2 rounded-md">
          <h3 className="text-md font-semibold text-gray-700 mb-2">
            Client Info
          </h3>
          <ul className="list-none space-y-2">
            <li>
              <span className="font-medium text-gray-600">IP Address:</span>{" "}
              {selectedThread.client_details?.ip || "N/A"}
            </li>
            <li>
              <span className="font-medium text-gray-600">OS/Device:</span>{" "}
              {selectedThread.client_details?.os || "N/A"} /{" "}
              {selectedThread.client_details?.device || "N/A"}
            </li>
            <li>
              <span className="font-medium text-gray-600">Browser:</span>{" "}
              {selectedThread.client_details?.browser || "N/A"}
            </li>
            <li>
              <span className="font-medium text-gray-600">User Agent:</span>{" "}
              {selectedThread.client_details?.userAgent || "N/A"}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default ParametersAndVariables;
