"use client"

import { useEffect, useRef, useState } from "react"
import { FileExtentions, formatFileSize, formatUploadDate } from "./utils"
import type { Category, FilesResources } from "./utils";
import ManageCategory from "./ManageCategory";
import EditFile from "./EditFile";
import { getFileAppearance } from "./fileAppearance";
import FileOptions from "./FileOptions";
import CreateCategorty from "./CreateCategorty";
import { useRouter, useSearchParams } from "next/navigation";
import { FiSearch } from "react-icons/fi";
import { FiRotateCcw } from "react-icons/fi";

type fileCategory = {
  files: FilesResources[];
  categories: Category[];
  totalPages: number;
  fileCount: number;
}


export default function FilesBrowser({ files, categories, totalPages, fileCount }: fileCategory) {
  const categoryDialogRef = useRef<HTMLDialogElement>(null)

  const router = useRouter();
  const searchParams = useSearchParams();
  const currentPage = Number(searchParams.get("page") ?? "1");
  const query = searchParams.get("q") ?? "";
  const extension = searchParams.get("extension") ?? "";
  const sortBy = searchParams.get("sortBy") ?? "uploadedAt";
  const order = searchParams.get("order") ?? "desc";

  let selectedSort = "";
  if (sortBy === "uploadedAt")
    selectedSort =
      order === "desc" ? "newest"
      : order === "asc" ? "oldest"
      : "";
  else if (sortBy === "size")
    selectedSort =
      order === "desc" ? "largest"
      : order === "asc" ? "smallest"
      : "";


  const [search, setSearch] = useState(query);

  function changePage(page: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`/files?${params.toString()}`)
  }

  function changeCategory(categoryId: number | null) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", "1");
    if (categoryId !== null)
      params.set("categoryId", categoryId.toString());
    else
      params.delete("categoryId");
    router.push(`/files?${params.toString()}`)
  }

  function changeSearch(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", "1");
    value = value.trim()
    if (value === "")
      params.delete("q");
    else
      params.set("q", value);

    router.push(`/files?${params.toString()}`)
  }

  function handleSearch(event: React.SubmitEvent<HTMLFormElement>){
    event.preventDefault()
    changeSearch(search);
  }

  function changeExtension(value: string){
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", "1");
    if (value === "")
      params.delete("extension");
    else
      params.set("extension", value);
    router.push(`/files?${params.toString()}`)
  }

  function changeSorting(value: string){
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", "1");

    if (value === "newest"){
      params.set("sortBy", "uploadedAt");
      params.set("order", "desc");
    }
    else if (value === "oldest"){
      params.set("sortBy", "uploadedAt");
      params.set("order", "asc");
    }

    else if (value === "largest"){
      params.set("sortBy", "size");
      params.set("order", "desc");
    }
    else if (value === "smallest"){
      params.set("sortBy", "size");
      params.set("order", "asc");
    }
    else
      return ;
    router.push(`/files?${params.toString()}`)
  }

  function resetFilters() {
    setSearch("");
    router.push("/files");
  }

  useEffect(() => {
    if (currentPage > (totalPages || 1))
      changePage(totalPages || 1);
  }, [currentPage, totalPages, changePage])

  useEffect(() => {
    setSearch(query)
  }, [query]);

  const categoryId = searchParams.get("categoryId");
  const selected = categoryId === null ? null : Number(categoryId);

  const hasSearchFilters = query !== "" || extension !== "";

  const isFilesEmpty = fileCount === 0;
  const isCategoryEmpty = !hasSearchFilters && selected !== null && totalPages === 0 ;

  const isNoMatches = totalPages === 0;
  const isPageEmpty = totalPages > 0 && files.length === 0;


  let message = null;
  if (isFilesEmpty)
    message = "You haven't uploaded any files yet."
  else if (isCategoryEmpty)
    message = "No files in this category."
  else if (isNoMatches)
    message = "No matching files found.";
  else if (isPageEmpty)
    message = "No files on this page.";

  const [selectedFile, setSelectedFile] = useState<FilesResources | null>(null)
  const fileOptionRef = useRef<HTMLDialogElement>(null);
  const editFileRef = useRef<HTMLDialogElement>(null);

  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)

  return (
    <>
      <div className="flex flex-col sm:flex-row items-center justify-between mb-3">
        <form onSubmit={handleSearch} className="w-full flex items-center">
            <input
              maxLength={255}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search files"
              className="bg-white my-6 outline-none w-full max-w-100 border border-[#d4d4d8] py-2.5 px-3 rounded-md"
              type="search"
              placeholder="Search files..."
            />
            <button
              className="
                bg-white border border-[#d4d4d8] text-indigo-600 hover:bg-indigo-50
                hover:border-indigo-600 p-2.5 ml-2 rounded-md cursor-pointer"
              type="submit"

            >
              <FiSearch size={20} />
            </button>
        </form>
        <CreateCategorty />
      </div>
      <div className="w-full min-w-0 max-w-full">
        <div className="flex gap-2 overflow-x-auto pb-2">
          <button
            className={`
            ${selected === null ? "bg-indigo-500 text-white" : "bg-[#f4f4f5] hover:bg-[#e4e4e7] text-[#3f3f46]"}
            px-4 py-2 mr-2 rounded-md cursor-pointer
          `}
            onClick={() => changeCategory(null)}
          >
            All
          </button>
          {categories.map(category => (
            <div key={category.id} className="flex items-center shrink-0">

              <button
                className={`
                  ${selected === category.id ? "bg-indigo-500 text-white" : "bg-[#f4f4f5] hover:bg-[#e4e4e7] text-[#3f3f46]"}
                  px-4 py-2 rounded-md cursor-pointer text-nowrap
                `}
                type="button"
                onClick={() => changeCategory(category.id)}
              >
                {category.name}
              </button>

              <button
                onClick={() => {
                  setSelectedCategory(category);
                  categoryDialogRef.current?.showModal()
                }}
                type="button"
                className="cursor-pointer"
                aria-label={`Manage ${category.name} category`}
              >
                ⋮
              </button>
            </div>
          ))}

          <ManageCategory
            selected={selected}
            changeCategory={changeCategory}
            selectedCategory={selectedCategory}
            categoryDialogRef={categoryDialogRef}
          />

        </div>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mt-3">
          <div className="">
            <button
              type="button"
              onClick={resetFilters}
              className="flex items-center gap-1 text-sm
                       text-[#71717a] hover:text-indigo-600 cursor-pointer"
            >
              <FiRotateCcw size={16} />
              Reset filters
            </button>
          </div>
          <div className="flex justify-end gap-3 mt-3">
            <select
              value={extension}
              onChange={(event) => changeExtension(event.target.value)}
              className="
              bg-white border border-[#d4d4d8] text-[#3f3f46]
              hover:border-indigo-600 rounded-md
              px-3 py-2 text-sm cursor-pointer"
              >
              <option value="">All file types</option>
              {FileExtentions.map(extension => (
                <option
                key={extension} value={extension}
                >
                  {extension.slice(1).toUpperCase()}
                </option>
              ))}
            </select>
            <select
              value={selectedSort}
              onChange={(event) => changeSorting(event.target.value)}
              className="
              bg-white border border-[#d4d4d8] text-[#3f3f46]
              hover:border-indigo-600 rounded-md
              px-3 py-2 text-sm cursor-pointer"
              >
              <option value="newest">Date: Newest</option>
              <option value="oldest">Date: Oldest</option>
              <option value="largest">Size: Largest</option>
              <option value="smallest">Size: Smallest</option>
            </select>
          </div>
        </div>
        <div>
          {message ? (
            <p className="mt-8 py-8 text-center text-sm text-[#71717a]">{message}</p>
          ) : (
            <div className="mt-5 border border-[#e4e4e7] bg-white ">
              <FileOptions
                selectedFile={selectedFile}
                setSelectedFile={setSelectedFile}
                fileOptionRef={fileOptionRef}
                editFileRef={editFileRef}
              />

              <EditFile
                selectedFile={selectedFile}
                setSelectedFile={setSelectedFile}
                editFileRef={editFileRef}
                categories={categories}
              />

              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#e4e4e7] text-[#71717a]">
                    <th className="text-left px-3 py-4 ">Name</th>
                    <th className="text-left px-3 py-4 hidden sm:table-cell">Size</th>
                    <th className="text-left px-3 py-4 hidden sm:table-cell">Type</th>
                    <th className="text-left px-3 py-4 hidden sm:table-cell">Uploaded</th>
                  </tr>
                </thead>
                <tbody>
                  {files.map(file => {
                    const appearance = getFileAppearance(file.extension)
                    return (
                      <tr
                        key={file.id}
                        className="border-b border-[#e4e4e7] hover:bg-[#f4f4f5]" >
                        <td className="px-4 py-4">
                          <button
                            className="text-left w-full cursor-pointer"
                            onClick={() => {
                              setSelectedFile(file)
                              fileOptionRef.current?.showModal()
                            }}
                          >
                            <div className="flex items-center gap-2">
                              <span className={`${appearance.background} p-2 rounded-md`}>{appearance.icon}</span>
                              <div className="flex flex-col">
                                <span title={file.name} className="max-w-45 sm:max-w-70 lg:max-w-90 truncate">{file.name}</span>
                                {file.description && (
                                  <p title={file.description} className="max-w-45 sm:max-w-70 lg:max-w-90 text-sm text-[#6a7282] truncate">
                                    {file.description}
                                  </p>
                                )}
                                <p className="sm:hidden text-xs text-[#71717a]">
                                  {file.extension.slice(1).toUpperCase()} · {formatFileSize(file.size)} · {formatUploadDate(file.uploadedAt)}
                                </p>
                              </div>
                            </div>
                          </button>
                        </td>
                        <td className="px-3 py-4 text-[#71717a] hidden sm:table-cell">{formatFileSize(file.size)}</td>
                        <td className="px-3 py-4 hidden sm:table-cell">
                          <span className="text-[#3f3f46] text-xs bg-[#e4e4e7] px-2 py-1 rounded-md">
                            {file.extension.slice(1).toUpperCase()}
                          </span>
                        </td>
                        <td className="px-3 py-4 text-[#71717a] hidden sm:table-cell">{formatUploadDate(file.uploadedAt)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {totalPages > 1 &&
                <div
                  className="flex justify-center items-center gap-4 p-4 border-t border-gray-200"
                >
                  <button
                    className="border border-[#d1d5dc] bg-white text-indigo-700
                      hover:bg-indigo-50 rounded-md px-3 py-2 text-sm cursor-pointer
                      disabled:bg-[#f3f4f6] disabled:text-[#99a1af] disabled:cursor-not-allowed"
                    disabled={currentPage === 1}
                    onClick={() => changePage(currentPage - 1)}
                  >
                    Previous
                  </button>
                  <p className="text-sm text-gray-500">Page {currentPage} of {totalPages}</p>
                  <button
                    className="border border-[#d1d5dc] bg-white text-indigo-700
                      hover:bg-indigo-50 rounded-md px-3 py-2 text-sm cursor-pointer
                      disabled:bg-[#f3f4f6] disabled:text-[#99a1af] disabled:cursor-not-allowed"
                    disabled={currentPage === totalPages}
                    onClick={() => changePage(currentPage + 1)}
                  >
                    Next
                  </button>
                </div>
              }
            </div>
          )}
        </div>
      </div>
    </>
  )
}
