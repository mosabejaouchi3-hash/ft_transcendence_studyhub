"use client"

import type { Category } from "./utils";
import { API } from "@/lib/getAPI";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { toast, Toaster } from "sonner";
import { useRouter } from "next/navigation";
import { MdClear } from "react-icons/md";

type ManageCategoryProps = {
  selected: number | null;
  changeCategory: (categoryId: number | null) => void;
  selectedCategory: Category | null;
  categoryDialogRef: React.RefObject<HTMLDialogElement | null>;
};

export default function ManageCategory(
  { selected,
    changeCategory,
    selectedCategory,
    categoryDialogRef,
  }: ManageCategoryProps
)
  {
  const router = useRouter();
    
  async function handleDeleteCategory(){
    if (!selectedCategory)
      return;
    let res;
    try {
      res = await API(`categories/${selectedCategory.id}`, "DELETE")
    } catch (error) {
      if (isRedirectError(error)) throw error;
          return toast.error("Unable to reach the server. Please try again", {
            id: "manage-category-feedback",
            toasterId: "updateCategory",
          });
    }
    if (!res.ok) {
      toast.error("Unable to delete category. Please try again", {
        toasterId: "updateCategory",
      })
      return ;
    }
    if (selected === selectedCategory.id)
      changeCategory(null);
    categoryDialogRef.current?.querySelector("form")?.reset();
    categoryDialogRef.current?.close();
    router.refresh();
    toast.success("Category deleted successfully", {
      toasterId: "toastNormal",
    });
  }

  function handleDeleteCategoryConfirm() {
    toast("Delete category?", {
      description: "Files in this category will be kept, but lose their category association.",
      id: "category-delete-confirm",
      toasterId: "delete-C-confirm",
      duration: Infinity,
      classNames: {
        actionButton: "!bg-red-500"
      },
      action: {
       label: "Delete",
       onClick: () => handleDeleteCategory(),
      },
      cancel: {
        label: "Cancel",
        onClick: () => {}, 
      }
    })
  }

  function handleCancelCategory(event: React.MouseEvent<HTMLButtonElement>){
    categoryDialogRef.current?.close()
    event.currentTarget.form?.reset();
  }

  function handleEscCategory( event: React.SyntheticEvent<HTMLDialogElement>) {
    event.currentTarget.querySelector("form")?.reset();
  }

  async function handleUpdateCategory(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const updCategory = data.get("updatedCategory")
    if (typeof updCategory !== "string")
      return;
    const name = updCategory.trim();
    if (name.length < 2) {
      toast.info("Category name must contain at least 2 characters", {
        id: "manage-category-feedback",
        toasterId: "updateCategory",
      });
      return;
    }
    let res;
    if (name === selectedCategory?.name) {
      toast.info("No changes made.", {
        id: "manage-category-feedback",
        toasterId: "updateCategory",
      });
      return;
    }
    try {
      res = await API(`categories/${selectedCategory?.id}`, "PATCH", { name })
    } catch (error) {
      if (isRedirectError(error)) throw error;
          return toast.error("Oops! Something went wrong", {
            id: "manage-category-feedback",
            toasterId: "updateCategory",
          });
    }
    if (!res.ok)
    {
      if (res.status === 409 || res.status === 400)
        toast.info(res.error.message, {
          id: "manage-category-feedback",
          toasterId: "updateCategory",
        });
      else
        toast.error("Oops! Something went wrong", {
          id: "manage-category-feedback",
          toasterId: "updateCategory",
        })
      return ;
    }
    categoryDialogRef.current?.close();
    router.refresh();
    form.reset();
    toast.success("Category updated successfully", {
      toasterId: "toastNormal",
    });
  }
  
  return (
    <div>
       <dialog
          onClose={() => {
            toast.dismiss("manage-category-feedback");
            toast.dismiss("category-delete-confirm");
          }}
          onCancel={handleEscCategory}
          ref={categoryDialogRef}
          className="relative category-settings-dialog bg-white border border-[#e4e4e7] rounded-xl p-6 m-auto"
        >
          <Toaster
            position='bottom-right'
            id='updateCategory'
            richColors
            visibleToasts={1}
            duration={5000}
          />
          <Toaster
            id='delete-C-confirm'
            visibleToasts={1}
          />
            <h2 className="mb-5 text-lg font-semibold">Manage category</h2>
            <form
              onSubmit={handleUpdateCategory}
              className="space-y-3"
            >
              <div className="">
                <label className="text-sm font-medium" htmlFor="updateInput">Category name</label>
                <input
                  defaultValue={selectedCategory?.name}
                  name="updatedCategory"
                  required
                  id="updateInput"
                  className="mt-2 border border-[#d4d4d8] outline-none w-full p-2.5 rounded-md"
                  type="text"
                  maxLength={20}
                />
                <p className="mt-1 text-xs text-[#71717a]">Maximum 20 characters</p>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={handleDeleteCategoryConfirm}
                  type="button"
                  className="text-red-600 hover:bg-red-50 px-4 py-2 cursor-pointer rounded-md"
                >
                  Delete
                </button>
                <button
                  type="button"
                  className="absolute top-1.5 right-0 hover:text-red-500 px-4 py-2 cursor-pointer rounded-md"
                  onClick={handleCancelCategory}
                  aria-label="Close category settings"
                >
                  <MdClear size={25}/>
                </button>
                <button
                  type="submit"
                  className="bg-indigo-500 hover:bg-indigo-600 px-4 py-2 cursor-pointer text-white rounded-md"
                >
                  Update
                </button>
              </div>
            </form>
        </dialog>
    </div>
  )
}

