
import { API } from "@/lib/getAPI";
import FilesBrowser from "./FilesBrowser";
import type { FilesResources, Category, SearchFilesResponse, FilesStats } from "./utils";
import { formatFileSize } from "./utils";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import ErrorPage from "@/components/error-page";
import { UploadFile } from "./UploadFile";
import Link from "next/link";


export default async function Files({ searchParams }: PageProps<'/files'> )
{
  const params = await searchParams;

  const query = new URLSearchParams();
  const keys = ["q", "page", "sortBy", "order", "extension", "categoryId"];

  for (const key of keys){
    const value = params[key];
    if (typeof value === "string")
      query.set(key, value);
  }


  let res;
  let categoryRes;
  let searchRes;
  let statsRes;
  try {
      res = await API<FilesResources[]>('files', 'GET');
      statsRes = await API<FilesStats>('files/stats', 'GET');
      categoryRes = await API<Category[]>('categories', "GET")
      searchRes = await API<SearchFilesResponse>(`files/search?${query.toString()}`, 'GET');
  }

  catch (error) {
    if (isRedirectError(error)) throw error;
    return <ErrorPage />
  }

  if (!res.ok)
    return <ErrorPage />

  if (!statsRes.ok){
    return <ErrorPage />
  }

  if (!categoryRes.ok){
    return <ErrorPage />
  }

  if (!searchRes.ok){
    if (searchRes.status === 400)
        return (
          <div className="text-center py-10">
            <p className="text-[#71717a]">Invalid search parameters.</p>
            <Link href="/files" className="text-indigo-600 hover:underline">
                Reset filters
            </Link>
          </div>
        );
    return <ErrorPage />
  }

  const categories = categoryRes.data;
  const files = searchRes.data.files
  const totalPages = searchRes.data.totalPages
  const { fileCount , totalSize } = statsRes.data;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Files</h1>
          <p className="text-sm text-[#71717a]">
            {fileCount} files | {formatFileSize(totalSize)} total
          </p>
        </div>
      <UploadFile categories={categories} />
      </div>
      <FilesBrowser
        files={files}
        categories={categories}
        totalPages={totalPages}
        fileCount={fileCount}/>
    </div>
  );
}
