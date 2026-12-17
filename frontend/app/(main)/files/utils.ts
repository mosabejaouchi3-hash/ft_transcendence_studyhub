
export interface FilesResources {
  id: string;
  name: string;
  size: number | null;
  mimeType: string;
  uploadedAt: string;
  description: string | null;
  categoryId: number | null;
  extension: string;
}

export type SearchFilesResponse = {
    files: FilesResources[];
    totalPages: number;
}

export type FilesStats = {
    fileCount: number;
    totalSize: number;
}

export interface Category {
  id: number;
  name: string;
}

export const FileExtentions = [
    ".pdf", ".png", ".jpg", ".jpeg",
    ".webp", ".mp4", ".webm", ".txt",
    ".md", ".cpp", ".hpp", ".ts",
    ".js", ".py"
];

export function formatFileSize(size: number | null) {
  if (size === null)
    return 'unknown';
  else if (size === 0)
    return "0 B"
  else if (size < 1024)
    return `${size} B`;
  else if (size < 1024 * 1024)
    return `${(size / 1024).toFixed(0)} KiB`;
  else
    return `${(size / (1024 * 1024)).toFixed(1)} MiB`;
}

export function formatUploadDate(uploadedAt: string) {
  const shortFormat = uploadedAt.slice(0, 16);
  const formatedTime = shortFormat.replace("T", " ");

  return `${formatedTime} UTC`;
}
