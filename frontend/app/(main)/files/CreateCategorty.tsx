"use client"

import { Toaster, toast } from "sonner";
import { API } from "@/lib/getAPI";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import React, { useRef } from "react"
import { useRouter } from "next/navigation";

export default function CreateCategorty() {

  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();

  function handleCancel(event: React.MouseEvent<HTMLButtonElement>){
    dialogRef.current?.close()
    event.currentTarget.form?.reset();
  }

  function handleEsc( event: React.SyntheticEvent<HTMLDialogElement>) {
    event.currentTarget.querySelector("form")?.reset();
  }
  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const category = data.get("category");
    if (typeof category !== "string")
      return ;
    
    const name = category.trim();
    if (name.length < 2) {
      toast.info("Category name must contain at least 2 characters", {
        id: "create-category-feedback",
        toasterId: "category",
      });
      return;
    }
  
    let res; 
    try {
      res = await API("categories", "POST", { name })
    } catch (error) {
      if (isRedirectError(error)) 
        throw error;
      return toast.error("Oops! Something went wrong", {
        id: "create-category-feedback",
        toasterId: "category",
      });
    }
    if (!res.ok)
    {
      if (res.status === 409)
        toast.info(res.error.message, {
          id: "create-category-feedback",
          toasterId: "category",
        });
      else if (res.status === 400)
        toast.info(res.error.message, {
          id: "create-category-feedback",
          toasterId: "category",
        });
      else
        toast.error("Oops! Something went wrong", {
          id: "create-category-feedback",
          toasterId: "category",
        })
      return ;
    }
    dialogRef.current?.close();
    router.refresh();
    form.reset();
    toast.success("Category created successfully", {
      toasterId: "toastNormal",
    });

  }

  return (
    <>
      <button onClick={() => dialogRef.current?.showModal()}
        className="whitespace-nowrap bg-white border border-[#d4d4d8] text-[#3f3f46] px-3 py-2 rounded-md cursor-pointer hover:bg-[#f4f4f5]">
        + New Category
      </button>
      <dialog
        onClose={() => toast.dismiss("create-category-feedback")}
        onCancel={handleEsc}
        ref={dialogRef}
        className="create-category-dialog  bg-white border border-[#e4e4e7] rounded-xl p-6 m-auto"
      >
        <Toaster
          position='bottom-right'
          id='category'
          richColors
          visibleToasts={1}
          duration={3000}
        />
        <div className="space-y-1 mb-5">
          <h2 className="text-lg font-semibold">Create Category</h2>
          <p className="text-sm text-[#71717a]">Organize your files with a new category</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="">
            <label className="text-sm font-medium" htmlFor="categoryInput">Category name</label>
            <input
              name="category"
              required
              id="categoryInput"
              className="mt-2 border border-[#d4d4d8] outline-none w-full p-2.5 rounded-md"
              type="text"
              maxLength={20}
              placeholder="e.g. Documents"
            />
            <p className="mt-1 text-xs text-[#71717a]">Maximum 20 characters</p>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="hover:bg-[#f4f4f5] px-4 py-2 cursor-pointer rounded-md"
              onClick={handleCancel}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-indigo-500 hover:bg-indigo-600 px-4 py-2 cursor-pointer text-white rounded-md"
            >
              Create
            </button>
          </div>
        </form>

      </dialog>
    </>
  )
}
