import { useState, useRef } from "react";
import { format } from "date-fns";
import type { Document } from "@shared/schema";

interface FileUploadAreaProps {
  permitId: string;
  documents: Document[];
}

export default function FileUploadArea({ permitId, documents }: FileUploadAreaProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFiles(files);
  };

  const handleFiles = (files: File[]) => {
    // TODO: Implement file upload functionality
    console.log("Files to upload:", files);
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes('pdf')) return 'fas fa-file-pdf text-red-500';
    if (mimeType.includes('word')) return 'fas fa-file-word text-blue-500';
    if (mimeType.includes('image')) return 'fas fa-file-image text-green-500';
    if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return 'fas fa-file-excel text-green-600';
    return 'fas fa-file-alt text-gray-500';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Drag and Drop Zone */}
      <div 
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          isDragOver 
            ? "border-primary bg-primary/5" 
            : "border-gray-300 bg-gray-50 hover:border-primary/50"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        data-testid="file-drop-zone"
      >
        <i className="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-4"></i>
        <p className="text-lg text-gray-600">Drag and drop files here</p>
        <p className="text-sm text-gray-500 mt-1">or click to browse</p>
        <input 
          type="file" 
          multiple 
          className="hidden" 
          ref={fileInputRef}
          onChange={handleFileSelect}
          data-testid="file-input"
        />
        <button 
          className="mt-4 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
          onClick={() => fileInputRef.current?.click()}
          data-testid="button-choose-files"
        >
          Choose Files
        </button>
      </div>

      {/* Uploaded Files List */}
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-gray-900">
          Uploaded Documents ({documents.length})
        </h4>
        
        {documents.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <i className="fas fa-file-alt text-4xl mb-4 text-gray-300"></i>
            <p>No documents uploaded yet</p>
            <p className="text-sm">Upload your first document to get started</p>
          </div>
        ) : (
          documents.map((document) => (
            <div key={document.id} className="flex items-center p-3 bg-white border rounded-lg">
              <div className="flex-shrink-0">
                <i className={`${getFileIcon(document.mimeType)} text-xl`}></i>
              </div>
              <div className="ml-3 flex-1">
                <p className="text-sm font-medium text-gray-900">{document.originalName}</p>
                <p className="text-sm text-gray-500">
                  {formatFileSize(document.fileSize)} • Uploaded {format(new Date(document.createdAt), "MMM dd, yyyy")}
                </p>
                {document.category && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 mt-1">
                    {document.category}
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <button 
                  className="text-primary hover:text-primary/80 text-sm"
                  data-testid={`button-preview-${document.id}`}
                >
                  Preview
                </button>
                <button 
                  className="text-red-600 hover:text-red-800 text-sm"
                  data-testid={`button-remove-${document.id}`}
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
