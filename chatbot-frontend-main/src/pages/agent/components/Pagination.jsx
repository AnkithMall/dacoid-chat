import { Button } from "@/components/ui/button";

const Pagination = ({
  currentPage,
  setCurrentPage,
  totalThreads,
  threadsPerPage,
  fetchThreads,
}) => {
  const totalPages = Math.ceil(totalThreads / threadsPerPage);

  const goToFirstPage = () => {
    if (currentPage > 1) {
      setCurrentPage(1);
      fetchThreads(1);
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => {
        const newPage = prev - 1;
        fetchThreads(newPage);
        return newPage;
      });
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => {
        const newPage = prev + 1;
        fetchThreads(newPage);
        return newPage;
      });
    }
  };

  const goToLastPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(totalPages);
      fetchThreads(totalPages);
    }
  };

  return (
    <div className="flex justify-center w-full items-center gap-2 mt-2 max-h-[50px]">
      {/* First Page */}
      <Button
        variant="outline"
        onClick={goToFirstPage}
        disabled={currentPage === 1}
      >
        {"<<"}
      </Button>

      {/* Previous Page */}
      <Button
        variant="outline"
        onClick={goToPreviousPage}
        disabled={currentPage === 1}
      >
        {"<"}
      </Button>

      {/* Page Indicator */}
      <span className="text-gray-500 text-sm">
        Page {currentPage} of {totalPages}
      </span>

      {/* Next Page */}
      <Button
        variant="outline"
        onClick={goToNextPage}
        disabled={currentPage === totalPages}
      >
        {">"}
      </Button>

      {/* Last Page */}
      <Button
        variant="outline"
        onClick={goToLastPage}
        disabled={currentPage === totalPages}
      >
        {">>"}
      </Button>
    </div>
  );
};

export default Pagination;
