"use client"

import type { Category, FilesResources } from "./utils";
import { API } from "@/lib/getAPI";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { toast, Toaster } from "sonner";
import { useRouter } from "next/navigation";


type EditFileProps = {
  selectedFile: FilesResources | null;
  setSelectedFile: React.Dispatch<React.SetStateAction<FilesResources | null>>;
  editFileRef: React.RefObject<HTMLDialogElement | null>;
  categories: Category[];
}

export default function EditFile({
  selectedFile,
  setSelectedFile,
  editFileRef,
  categories
}: EditFileProps
) {
  const router = useRouter();

  async function handelUpdateFile(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const fileName = data.get("fileName");
    if (fileName?.toString() === "")
      data.delete("fileName")
    else {
      const name = fileName?.toString().trim() ?? "";
      if (name === "") {
        toast.info("File name cannot contain only whitespace.", {
          id: "edit-file-feedback",
          toasterId: "updateFile",
        });
        return;
      }
      else if (name.length > 255) {
        toast.info("File Name must be between 1 and 255 characters.", {
          id: "edit-file-feedback",
          toasterId: "updateFile",
        });
        return;
      }
      data.set("fileName", name);
    }

    const description = data.get("description");
    if (description?.toString() === "")
      data.delete("description")
    else {
      const descriptionStr = description?.toString().trim() ?? "";
      if (descriptionStr === "") {
        toast.info("Description cannot contain only whitespace.", {
          id: "edit-file-feedback",
          toasterId: "updateFile",
        });
        return;
      }
      else if (descriptionStr.length < 2 || descriptionStr.length > 500) {
        toast.info("Description must be between 2 and 500 characters.", {
          id: "edit-file-feedback",
          toasterId: "updateFile",
        });
        return;
      }
      data.set("description", descriptionStr);
    }


    const categoryId = data.get("categoryId");
    const categoryIdStr = categoryId?.toString();
    if (categoryIdStr === "")
      data.delete("categoryId")

    else if (Number(categoryIdStr) <= 0 || !Number.isSafeInteger(Number(categoryIdStr))) {
      toast.warning("Invalid category!", {
        id: "edit-file-feedback",
        toasterId: "updateFile",
      });
      return;
    }
    const body = {
      name: data.get("fileName")?.toString(),
      categoryId: data.has("categoryId")
        ? Number(data.get("categoryId")?.toString())
        : null,
      description: data.get("description")?.toString() ?? null,
    }
  
    if (!selectedFile)
      return;
    const originalName = selectedFile.name.slice(0, -selectedFile.extension.length);
    if (
      (body.name === undefined || body.name === originalName) &&
      body.categoryId === (selectedFile.categoryId ?? null) &&
      body.description === (selectedFile.description ?? null)
    ) {
      toast.info("No changes made.", {
        id: "edit-file-feedback",
        toasterId: "updateFile",
      });
      return;
    }
  
    let res;
    try {
      res = await API(`files/${selectedFile?.id}`, "PATCH", body)
    } catch (error) {
      if (isRedirectError(error)) throw error;
      return toast.error("Unable to reach the server. Please try again", {
        id: "edit-file-feedback",
        toasterId: "updateFile",
      });
    }
    if (!res.ok) {
      if (res.status === 400 && res.error.details)
        toast.info(res.error.details?.join(", "), {
          id: "edit-file-feedback",
          toasterId: "updateFile",
        });
      else
        toast.error("Unable to update file. Please try again.", {
          id: "edit-file-feedback",
          toasterId: "updateFile",
        });
      return;
    }
    toast.success("File updated successfully.", {
      toasterId: "toastNormal",
    });

    editFileRef.current?.close();
    setSelectedFile(null);
    router.refresh();
    form.reset();
  }

  function handleCancelEdit(event: React.MouseEvent<HTMLButtonElement>) {
    editFileRef.current?.close()
    event.currentTarget.form?.reset();
  }

  function handleEscEdit(event: React.SyntheticEvent<HTMLDialogElement>) {
    event.currentTarget.querySelector("form")?.reset();
  }

  return (
    <dialog
      onClose={() => toast.dismiss("edit-file-feedback")}
      onCancel={handleEscEdit}
      ref={editFileRef}
      className="category-settings-dialog bg-white border border-[#e4e4e7] rounded-xl m-auto p-6 w-[90%] max-w-md"
    >
      <Toaster
        position='bottom-right'
        id='updateFile'
        richColors
        visibleToasts={1}
        duration={4000}
      />
      <form
        onSubmit={handelUpdateFile}
        key={selectedFile?.id}
        className="space-y-5 "
      >
        <h2 className="mb-5 text-lg font-bold">Edit File</h2>
        <div className="space-y-2">
          <label htmlFor="updateFile" className="block text-base">File name</label>
          <input
            maxLength={255}
            id="updateFile"
            className="resize-none border border-[#d4d4d8] outline-none w-full rounded-md p-2.5 focus:border-indigo-500"
            name="fileName"
            defaultValue={selectedFile?.name.slice(0, -selectedFile.extension.length)}
          />
          <p className="text-xs text-[#6a7282]">Optional · 1 - 255 characters · Extension remains unchanged</p>
        </div>
        <div className="space-y-2">
          <label htmlFor="categoryId" className="block text-base">Category</label>
          <select
            defaultValue={selectedFile?.categoryId ?? ""}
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
            defaultValue={selectedFile?.description ?? ""}
            placeholder="Optional description..."
            className="resize-none focus:border-indigo-500 border border-[#d4d4d8] outline-none w-full rounded-md p-2.5"
          />
          <p className="text-xs text-[#6a7282]">
            Optional · 2 - 500 characters
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={handleCancelEdit}
            className="rounded-md px-4 py-2 hover:bg-[#f4f4f5] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-md bg-indigo-500 px-4 py-2 text-white hover:bg-indigo-600 cursor-pointer"
          >
            Update
          </button>
        </div>
      </form>
    </dialog>
  )
}