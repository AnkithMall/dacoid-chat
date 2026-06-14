import React from "react";
import { Input } from "@/components/ui/input";

function SearchInput({
  searchInput,
  setSearchInput,
  threadsPerPage,
  setThreadsPerPage,
}) {
  return (
    <div className="h-14 flex justify-between items-center border-b px-4 ">
      <div className="relative flex items-center flex-grow max-w-lg">
        <img
          src="./icons/search-line.svg"
          alt="Search Icon"
          className="absolute left-3 w-5 h-5 text-muted-foreground"
        />
        <Input
          placeholder="Search"
          className="pl-10 pr-4 h-10 w-full rounded-md border border-gray-300"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
      </div>
      {/* Page Limit drop down */}
      <select
        className="h-10 px-3 ml-3 bg-white border border-gray-300 rounded-md"
        value={threadsPerPage}
        onChange={(e) => setThreadsPerPage(e.target.value)}
      >
        {[10, 20, 30, 40, 50].map((limit) => (
          <option key={limit} value={limit}>
            {limit}
          </option>
        ))}
      </select>
    </div>
  );
}

export default SearchInput;
