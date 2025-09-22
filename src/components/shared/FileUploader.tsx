"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";

export type FileUploaderProps = {
  accept?: { [mime: string]: string[] };
  maxSize?: number; // in bytes
  onFiles?: (files: File[]) => void;
};

export function FileUploader({ accept, maxSize = 20 * 1024 * 1024, onFiles }: FileUploaderProps) {
  const [error, setError] = useState<string | null>(null);
  const onDrop = useCallback(
    (accepted: File[], rejected: any[]) => {
      if (rejected?.length) {
        setError("Some files were rejected");
      } else {
        setError(null);
      }
      if (accepted?.length) onFiles?.(accepted);
    },
    [onFiles]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ accept, maxSize, onDrop });

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-md p-6 text-sm ${
        isDragActive ? "border-primary bg-primary/5" : "border-border bg-background"
      }`}
    >
      <input {...getInputProps()} />
      <p>Drag and drop files here, or click to select</p>
      {error ? <p className="text-red-600 mt-2">{error}</p> : null}
    </div>
  );
}
