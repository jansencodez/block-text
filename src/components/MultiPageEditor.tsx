import React, { useState } from "react";
import { BlockEditor } from "./BlockEditor";
import { MultiPageEditorProps, Page, Block } from "../types";
import { FaPlus, FaTrash, FaEdit, FaSave, FaEye } from "react-icons/fa";

export const MultiPageEditor: React.FC<MultiPageEditorProps> = ({
  document,
  onChange,
  className = "",
  isDarkMode = false,
}) => {
  const [selectedPageId, setSelectedPageId] = useState<string>(
    document.pages[0]?.id || ""
  );
  const [editingPageTitle, setEditingPageTitle] = useState<string>("");
  const [isEditingTitle, setIsEditingTitle] = useState<string | null>(null);

  const selectedPage = document.pages.find(
    (page) => page.id === selectedPageId
  );

  // Local createPage function to avoid circular dependency
  const createPage = (
    title: string,
    blocks: Block[] = [],
    order: number = 0
  ): Page => ({
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    title,
    blocks,
    order,
  });

  const addPage = () => {
    const newPage = createPage(
      `Page ${document.pages.length + 1}`,
      [],
      document.pages.length
    );
    const updatedDocument = {
      ...document,
      pages: [...document.pages, newPage],
      updatedAt: new Date().toISOString(),
    };
    onChange(updatedDocument);
    setSelectedPageId(newPage.id);
  };

  const deletePage = (pageId: string) => {
    if (document.pages.length <= 1) return; // Don't delete the last page

    const updatedPages = document.pages.filter((page) => page.id !== pageId);
    const updatedDocument = {
      ...document,
      pages: updatedPages,
      updatedAt: new Date().toISOString(),
    };
    onChange(updatedDocument);

    // Select the first page if we deleted the selected one
    if (selectedPageId === pageId) {
      setSelectedPageId(updatedPages[0]?.id || "");
    }
  };

  const updatePageTitle = (pageId: string, newTitle: string) => {
    const updatedPages = document.pages.map((page) =>
      page.id === pageId ? { ...page, title: newTitle } : page
    );
    const updatedDocument = {
      ...document,
      pages: updatedPages,
      updatedAt: new Date().toISOString(),
    };
    onChange(updatedDocument);
    setIsEditingTitle(null);
  };

  const updatePageBlocks = (pageId: string, blocks: Block[]) => {
    const updatedPages = document.pages.map((page) =>
      page.id === pageId ? { ...page, blocks } : page
    );
    const updatedDocument = {
      ...document,
      pages: updatedPages,
      updatedAt: new Date().toISOString(),
    };
    onChange(updatedDocument);
  };

  const startEditingTitle = (page: Page) => {
    setEditingPageTitle(page.title);
    setIsEditingTitle(page.id);
  };

  const saveTitleEdit = (pageId: string) => {
    if (editingPageTitle.trim()) {
      updatePageTitle(pageId, editingPageTitle.trim());
    }
  };

  return (
    <div className={`flex h-full ${className}`}>
      {/* Sidebar - Page List */}
      <div className="w-80 border-r border-gray-200 bg-white flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">
            {document.title}
          </h2>
          <button
            onClick={addPage}
            className="w-full flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FaPlus className="text-sm" />
            Add Page
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="p-2">
            {document.pages.map((page) => (
              <div
                key={page.id}
                className={`mb-2 p-3 rounded-lg border transition-colors ${
                  selectedPageId === page.id
                    ? "bg-blue-50 border-blue-200"
                    : "bg-white border-gray-200 hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  {isEditingTitle === page.id ? (
                    <input
                      type="text"
                      value={editingPageTitle}
                      onChange={(e) => setEditingPageTitle(e.target.value)}
                      onBlur={() => saveTitleEdit(page.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          saveTitleEdit(page.id);
                        } else if (e.key === "Escape") {
                          setIsEditingTitle(null);
                        }
                      }}
                      className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      autoFocus
                    />
                  ) : (
                    <button
                      onClick={() => setSelectedPageId(page.id)}
                      className="flex-1 text-left text-sm font-medium text-gray-900 hover:text-blue-600 transition-colors"
                    >
                      {page.title}
                    </button>
                  )}

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => startEditingTitle(page)}
                      className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <FaEdit className="text-xs" />
                    </button>
                    {document.pages.length > 1 && (
                      <button
                        onClick={() => deletePage(page.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <FaTrash className="text-xs" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="text-xs text-gray-500">
                  {page.blocks.length} blocks
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content - Page Editor */}
      <div className="flex-1 flex flex-col">
        {selectedPage ? (
          <>
            <div className="p-4 border-b border-gray-200 bg-white">
              <h3 className="text-lg font-semibold text-gray-800">
                {selectedPage.title}
              </h3>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <BlockEditor
                blocks={selectedPage.blocks}
                onChange={(blocks) => updatePageBlocks(selectedPage.id, blocks)}
                isDarkMode={isDarkMode}
                className="min-h-full"
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <FaEye className="text-4xl mb-4 mx-auto" />
              <p>No pages available</p>
              <p className="text-sm">Click "Add Page" to get started</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
