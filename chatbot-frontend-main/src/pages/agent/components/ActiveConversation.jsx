import React from "react";
import Pagination from "./Pagination";
import FilterDropdown from "./FilterDropdown";
import SearchInput from "./SearchInput";
import DisplayThreads from "./DisplayThreads";

const ActiveConversation = ({
  searchInput,
  setSearchInput,
  setApiParams,
  accountId,
  loading,
  displayedResults,
  handleDeleteThread,
  searchPage,
  setSearchPage,
  currentPage,
  setCurrentPage,
  totalThreads,
  threadsPerPage,
  setThreadsPerPage,
  fetchThreads,
  selectedThread,
  handleSelectThread,
}) => {
  return (
    <div className="col-span-2 border-r h-[calc(100vh-57px)] overflow-y-scroll">
      <div className="flex items-center gap-2.5 p-3 border-b border-[#E6EBF0] h-[50px]">
        <span className="text-[#101828] text-base font-medium pl-3 pb-1">
          Active Conversations
        </span>
      </div>
      <SearchInput
        searchInput={searchInput}
        setSearchInput={setSearchInput}
        threadsPerPage={threadsPerPage}
        setThreadsPerPage={setThreadsPerPage}
      />
      <FilterDropdown account={accountId} setApiParams={setApiParams} />
      <div
        className={`${
          loading
            ? "flex justify-center items-center"
            : "max-h-[60%] overflow-y-scroll"
        }`}
      >
        {loading ? (
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500"></div>
        ) : displayedResults.length === 0 ? (
          <div className="flex justify-center items-start h-full pt-4">
            <p className="text-gray-500 text-lg">No threads available.</p>
          </div>
        ) : (
          <DisplayThreads
            threads={displayedResults}
            selectedThread={selectedThread}
            handleSelectThread={handleSelectThread}
            handleDeleteThread={handleDeleteThread}
          />
        )}
      </div>
      <Pagination
        displayedResults={displayedResults}
        searchPage={searchPage}
        setSearchPage={setSearchPage}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalThreads={totalThreads}
        threadsPerPage={threadsPerPage}
        fetchThreads={fetchThreads}
      />
    </div>
  );
};

export default ActiveConversation;
