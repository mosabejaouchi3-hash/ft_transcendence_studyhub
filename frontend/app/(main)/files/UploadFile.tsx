"use client"

import { useRef } from "react";
import type { Category } from "./utils";
import { toast, Toaster } from "sonner";
import { fileTypeFromBlob } from "file-type";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FiUpload } from "react-icons/fi";

const allowedMimeTypes: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

const allowedExtensions = new Set([
  ".pdf", ".png", ".jpg", ".jpeg", ".webp", ".mp4", ".webm",
  ".txt", ".md", ".cpp", ".hpp", ".ts", ".js", ".py",
]);

export function UploadFile({ categories = [], roomId }: { categories?: Category[]; roomId?: string }) {

  const dialogRef = useRef<HTMLDialogElement>(null)
  const [isValidating, setIsValidating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const router = useRouter();

  const isRoom = roomId !== undefined

  async function isValidTextFile(file: File) {
    const textDecoder = new TextDecoder('utf-8', { fatal: true });
    try {
      for await (const chunk of file.stream()) {
        textDecoder.decode(chunk, { stream: true });
      }
      textDecoder.decode();
      return true
    }
    catch (error) {
      return false
    }
  }

  async function validateFile(file: File) {
    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();

    let isVideo = false;
    if (extension === ".mp4" || extension === ".webm")
      isVideo = true;
    const maxSize = isVideo ? 100 * 1024 * 1024 : 25 * 1024 * 1024;

    if (file.size > maxSize) {
      toast.warning(
          isVideo
              ? "Videos must not exceed 100 MiB."
              : "Non-video files must not exceed 25 MiB.",
          {
              id: "upload-file-feedback",
              toasterId: "uploadFile",
          }
      );
      return false;
    }
    if (!allowedExtensions.has(extension)) {
      toast.warning("Unsupported file type", {
        id: "upload-file-feedback",
        toasterId: "uploadFile",
      })
      return false;
    }
    const expectedMime = allowedMimeTypes[extension];
    if (expectedMime !== undefined) {
      let detected
      try {
        detected = await fileTypeFromBlob(file);
      } catch (error) {
        toast.warning("Unable to validate file format", {
          id: "upload-file-feedback",
          toasterId: "uploadFile",
        })
        return false
      }

      if (detected?.mime !== expectedMime) {
        toast.warning("File content does not match its extension", {
          id: "upload-file-feedback",
          toasterId: "uploadFile",
        });
        return false;
      }
    }
    else {
      if (!(await isValidTextFile(file))) {
        toast.warning("Invalid text file format", {
          id: "upload-file-feedback",
          toasterId: "uploadFile",
        });
        return false;
      }
    }
    return true;
  }

  async function handleUpload(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isValidating)
      return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("file");
    if (!(file instanceof File) || file.name === "") {
      toast.warning("Please select a file", {
        id: "upload-file-feedback",
        toasterId: "uploadFile",
      });
      return;
    }

    const categoryId = data.get("categoryId");
    const categoryIdStr = categoryId?.toString().trim() ?? "";

    if (categoryIdStr === "")
      data.delete("categoryId")
    else if (Number(categoryIdStr) <= 0 || !Number.isSafeInteger(Number(categoryIdStr))) {
      toast.warning("Invalid category!", {
        id: "upload-file-feedback",
        toasterId: "uploadFile",
      });
      return;
    }
    else
      data.set("categoryId", categoryIdStr);

    const description = data.get("description");
    const descriptionStr = description?.toString().trim() ?? "";
    if (descriptionStr === "")
      data.delete("description")
    else if (descriptionStr.length < 2 || descriptionStr.length > 500) {
      toast.info("Description must be between 2 and 500 characters.", {
        id: "upload-file-feedback",
        toasterId: "uploadFile",
      });
      return;
    }
    else
      data.set("description", descriptionStr);

    const xhr = new XMLHttpRequest();

    const uploadUrl = isRoom ? `/upload-file?roomId=${roomId}` : '/upload-file'

    xhr.open("POST", uploadUrl);

    setProgress(0);
    setIsUploading(true);
    dialogRef.current!.setAttribute("closedby", "none");
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percentage = Math.round(
          (event.loaded / event.total) * 100
        );
        setProgress(percentage);
      }
    }

    xhr.onload = () => {
      dialogRef.current!.setAttribute("closedby", "closerequest");
      if (xhr.status >= 200 && xhr.status < 300) {
        toast.success("File uploaded successfully.", {
          toasterId: "toastNormal",
        });
        dialogRef.current?.close();
        form.reset();
        router.refresh();
      }
      else {
        if (xhr.status === 400) {
          try {
            const error = JSON.parse(xhr.responseText);
            toast.info(error.details?.join(", ") || error.message, {
              id: "upload-file-feedback",
              toasterId: "uploadFile",
            });
          }
          catch {
            toast.error("Upload failed. Please try again", {
              id: "upload-file-feedback",
              toasterId: "uploadFile",
            });
          }
        }
        else {
          toast.error("Upload failed. Please try again", {
            id: "upload-file-feedback",
            toasterId: "uploadFile",
          });
        }
      }
      setIsUploading(false);
    }
    xhr.onerror = () => {
      dialogRef.current!.setAttribute("closedby", "closerequest");
      toast.error("Unable to reach the server. Please try again", {
        id: "upload-file-feedback",
        toasterId: "uploadFile"
      })
      setIsUploading(false);
    }
    xhr.send(data);
  }

  function handleCancel(event: React.MouseEvent<HTMLButtonElement>) {
    dialogRef.current?.close();
    event.currentTarget.form?.reset();
  }

  function handleEsc(event: React.SyntheticEvent<HTMLDialogElement>) {
    if (isUploading) {
      event.preventDefault()
      return;
    }
    event.currentTarget.querySelector("form")?.reset();
  }



  return (
    <div>
      <button
        onClick={() => {
          dialogRef.current?.showModal()
        }}
        type="button"
        className="flex items-center gap-2.5 bg-indigo-500 hover:bg-indigo-600 border-0 border-[#d4d4d8] text-white px-3 py-2 rounded-md cursor-pointer"
      >
        <FiUpload />
        Upload file
      </button>
      <dialog
        onClose={() => toast.dismiss("upload-file-feedback")}
        onCancel={handleEsc}
        ref={dialogRef}
        className="category-settings-dialog bg-white border border-[#e4e4e7] rounded-xl m-auto p-6 w-[90%] max-w-md"
      >
        <Toaster
          position='bottom-right'
          id='uploadFile'
          richColors
          visibleToasts={1}
          duration={4000}
        />
        <form
          onSubmit={handleUpload}
          className="space-y-5 "
        >
          <h2 className="mb-5 text-lg font-bold">Upload File</h2>
          <div className="space-y-2">
            <label htmlFor="file" className="block text-base">File</label>
            <input
              disabled={isValidating || isUploading}
              id="file"
              className=
              "\
                file:rounded-md file:border file:border-[#d4d4d8] file:bg-indigo-50 file:mr-3 \
                file:text-indigo-700 file:font-medium file:px-3 file:py-2 file:cursor-pointer \
                border border-[#d4d4d8] outline-none w-full rounded-md p-2.5 \
              "
              required
              type="file"
              name="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.mp4,.webm,.txt,.md,.cpp,.hpp,.ts,.js,.py"
              onChange={async (event) => {
                const input = event.currentTarget;
                const file = input.files?.[0];
                if (!file)
                  return;
                setIsValidating(true);
                try {
                  if (!(await validateFile(file)))
                    input.value = "";
                } finally {
                  setIsValidating(false);
                }
              }}
            />
            <p className="text-xs text-[#6a7282]">Maximum file size: 25 Mib (100 MiB for videos)</p>
          </div>
          {!isRoom && (
            <>
              <div className="space-y-2">
                <label htmlFor="categoryId" className="block text-base">Category</label>
                <select
                  id="categoryId"
                  name="categoryId"
                  className="focus:border-indigo-500 border border-[#d4d4d8] rounded-md w-full p-2.5 bg-white outline-none"
                >
                  <option value="">No category</option>
                  {categories.map(category => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="description" className="block text-base">Description</label>
                <textarea
                  maxLength={500}
                  rows={5}
                  id="description"
                  name="description"
                  placeholder="Optional description..."
                  className="focus:border-indigo-500 border border-[#d4d4d8] outline-none w-full rounded-md p-2.5"
                />
                <p className="text-xs text-[#6a7282]">
                  Optional · 2 - 500 characters
                </p>
              </div>
            </>
          )}
          {isUploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{progress === 100 ? "Processing..." : "Uploading..."}</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-gray-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-indigo-500"
                  style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button
              disabled={isUploading}
              type="button"
              onClick={handleCancel}
              className="rounded-md px-4 py-2 hover:bg-[#f4f4f5] cursor-pointer"
            >
              Cancel
            </button>
            <button
              disabled={isUploading}
              type="submit"
              className="rounded-md bg-indigo-500 px-4 py-2 text-white hover:bg-indigo-600 cursor-pointer"
            >
              {isValidating ? "Validating..." : "Upload"}

            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
