import React, { useState } from "react";
import { BlockRenderer } from "./BlockRenderer";
import { MultiPageRendererProps } from "../types";
import { FaChevronLeft, FaChevronRight, FaList } from "react-icons/fa";

export const MultiPageRenderer: React.FC<MultiPageRendererProps> = ({
  document,
  className = "",
}) => {
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [showPageList, setShowPageList] = useState(false);

  const currentPage = document.pages[currentPageIndex];
  const totalPages = document.pages.length;

  const goToPreviousPage = () => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(currentPageIndex - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPageIndex < totalPages - 1) {
      setCurrentPageIndex(currentPageIndex + 1);
    }
  };

  const goToPage = (index: number) => {
    setCurrentPageIndex(index);
    setShowPageList(false);
  };

  if (totalPages === 0) {
    return (
      <div className={`flex items-center justify-center p-8 ${className}`}>
        <div className="text-center text-gray-500">
          <p>No pages to display</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{document.title}</h1>
            {document.description && (
              <p className="text-gray-600 mt-1">{document.description}</p>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowPageList(!showPageList)}
              className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <FaList className="text-sm" />
              <span className="text-sm">Pages</span>
            </button>
          </div>
        </div>
      </div>

      {/* Page List Dropdown */}
      {showPageList && (
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {document.pages.map((page, index) => (
              <button
                key={page.id}
                onClick={() => goToPage(index)}
                className={`p-3 text-left rounded-lg border transition-colors ${
                  index === currentPageIndex
                    ? "bg-blue-50 border-blue-200 text-blue-900"
                    : "bg-white border-gray-200 hover:bg-gray-50"
                }`}
              >
                <div className="font-medium text-sm">{page.title}</div>
                <div className="text-xs text-gray-500 mt-1">
                  {page.blocks.length} blocks
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Page Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-8">
          {currentPage && (
            <div>
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  {currentPage.title}
                </h2>
                <div className="w-24 h-1 bg-blue-500 rounded"></div>
              </div>
              
              <div className="prose max-w-none">
                <BlockRenderer blocks={currentPage.blocks} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="bg-white border-t border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <button
            onClick={goToPreviousPage}
            disabled={currentPageIndex === 0}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              currentPageIndex === 0
                ? "text-gray-400 cursor-not-allowed"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <FaChevronLeft className="text-sm" />
            <span>Previous</span>
          </button>

          <div className="text-sm text-gray-600">
            Page {currentPageIndex + 1} of {totalPages}
          </div>

          <button
            onClick={goToNextPage}
            disabled={currentPageIndex === totalPages - 1}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              currentPageIndex === totalPages - 1
                ? "text-gray-400 cursor-not-allowed"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <span>Next</span>
            <FaChevronRight className="text-sm" />
          </button>
        </div>
      </div>
    </div>
  );
};
