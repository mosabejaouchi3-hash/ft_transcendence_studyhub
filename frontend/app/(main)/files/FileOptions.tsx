import React, { useRef } from "react"
import { formatFileSize, formatUploadDate } from "./utils"
import type { FilesResources } from "./utils";
import { API } from "@/lib/getAPI";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { toast, Toaster } from "sonner";
import { useRouter } from "next/navigation";
import { MdClear } from "react-icons/md";
import { getFileAppearance } from "./fileAppearance";


type FileOptionsProps = {
  selectedFile: FilesResources | null;
  setSelectedFile: React.Dispatch<React.SetStateAction<FilesResources | null>>;
  fileOptionRef: React.RefObject<HTMLDialogElement | null>;
  editFileRef: React.RefObject<HTMLDialogElement | null>;
}

export default function FileOptions(
  {
    selectedFile,
    setSelectedFile,
    fileOptionRef,
    editFileRef
  }: FileOptionsProps
) {
  const descriptionDialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();

  async function handleDeleteFile() {
    if (!selectedFile)
      return;
    let res;
    try {
      res = await API(`files/${selectedFile.id}`, "DELETE")
    } catch (error) {
      if (isRedirectError(error)) throw error;
      return toast.error("Unable to reach the server. Please try again", {
        id: "file-delete-error",
        toasterId: "DeleteFile",
      });
    }
    if (!res.ok) {
      toast.error("Unable to delete file. Please try again", {
        id: "file-delete-error",
        toasterId: "DeleteFile",
      })
      return;
    }
    setSelectedFile(null);
    fileOptionRef.current?.close();
    router.refresh();

    toast.success("File deleted successfully", {
      toasterId: "toastNormal",
    });
  }

  function handleDeleteFileConfirm() {
    toast("Delete this file?", {
      description: "This file will be permanently deleted.",
      id: "file-delete-confirm",
      toasterId: "delete-F-confirm",
      duration: Infinity,
      classNames: {
        actionButton: "!bg-red-500"
      },
      action: {
        label: "Delete",
        onClick: () => handleDeleteFile(),
      },
      cancel: {
        label: "Cancel",
        onClick: () => { },
      }
    })
  }

  function handleCloseFileOptions() {
    toast.dismiss("file-delete-confirm");
    toast.dismiss("file-delete-error");
  }

  function handelFileOption() {
    fileOptionRef.current?.close();
    editFileRef.current?.showModal();
  }
  const selectedAppearance = selectedFile ? getFileAppearance(selectedFile.extension) : null

  return (
    <>
      <dialog
        onClose={handleCloseFileOptions}
        ref={fileOptionRef}
        className="relative category-settings-dialog bg-white border border-[#e4e4e7] rounded-xl p-6 m-auto w-[90%] max-w-sm"
      >
        <Toaster
          position='bottom-right'
          id='DeleteFile'
          richColors
          visibleToasts={1}
          duration={5000}
        />
        <Toaster
          id='delete-F-confirm'
          visibleToasts={1}
        />
        <h2 className="mb-5 text-lg font-bold">File Options</h2>
        <div className="flex items-center gap-2">
          {selectedAppearance && (
            <span className={`${selectedAppearance.background} p-2 rounded-md`}>{selectedAppearance.icon}</span>
          )}
          <div className="flex flex-col min-w-0">
            <span title={selectedFile?.name} className="truncate">{selectedFile?.name}</span>
            {selectedFile && (
              <p className="text-xs text-[#71717a]">
                {selectedFile.extension.slice(1).toUpperCase()} · {formatFileSize(selectedFile.size)} · {formatUploadDate(selectedFile.uploadedAt)}
              </p>
            )}
            <button
              type="button"
              className="text-xs text-indigo-600 hover:underline cursor-pointer text-left"
              onClick={() => descriptionDialogRef.current?.showModal()}
            >
              View description
            </button>
          </div>
        </div>
        <button
          type="button"
          className="absolute top-1.5 right-0 hover:text-red-500 px-4 py-2 cursor-pointer rounded-md"
          aria-label="Close file description"
          onClick={() => fileOptionRef.current?.close()}
        >
          <MdClear size={25} />
        </button>
        <div className="flex justify-end gap-2 mt-5">
          <button
            onClick={handleDeleteFileConfirm}
            type="button"
            className="mr-auto text-red-600 hover:bg-red-50 px-4 py-2 cursor-pointer rounded-md" >
            Delete
          </button>
          <button
            onClick={() => window.open(
              `/preview-file/${selectedFile?.id}`,
              "_blank",
              "noopener"
            )
            }
            type="button"
            className="border border-[#d4d4d8] hover:bg-[#f4f4f5] px-4 py-2 cursor-pointer rounded-md" >
            Preview
          </button>
          <button
            onClick={handelFileOption}
            type="button"
            className="bg-indigo-500 hover:bg-indigo-600 px-4 py-2 cursor-pointer text-white rounded-md" >
            Edit
          </button>
        </div>
      </dialog>
      <dialog
        ref={descriptionDialogRef}
        className="category-settings-dialog bg-white border border-[#e4e4e7] rounded-xl m-auto p-6 w-[90%] max-w-sm"
      >
        <h2 className="mb-3 text-lg font-semibold">File Description</h2>
        <p className={`text-sm wrap-anywhere ${!selectedFile?.description ? "text-gray-500" : ""}`}>{selectedFile?.description || "No description provided."}</p>
        <button
          type="button"
          className="absolute top-1.5 right-0 hover:text-red-500 px-4 py-2 cursor-pointer rounded-md"
          aria-label="Close file options"
          onClick={() => {
            descriptionDialogRef.current?.close()
          }}
        >
          <MdClear size={25} />
        </button>
      </dialog>
    </>
  )
}