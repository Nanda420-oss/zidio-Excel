import React, { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle } from 'lucide-react';
import { parseExcelFile, validateExcelFile } from '../../utils/excel';
import { saveFileUpload } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';
import { FileUpload as FileUploadType } from '../../types';

interface FileUploadProps {
  onFileUploaded: (fileData: FileUploadType) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileUploaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileUpload = async (file: File) => {
    setError('');
    setSuccess('');
    setIsUploading(true);

    try {
      if (!validateExcelFile(file)) {
        throw new Error('Please upload a valid Excel file (.xlsx or .xls)');
      }

      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        throw new Error('File size must be less than 10MB');
      }

      const { data, columns } = await parseExcelFile(file);
      
      const fileUpload: FileUploadType = {
        id: Date.now().toString(),
        userId: user!.id,
        fileName: file.name,
        uploadDate: new Date().toISOString(),
        dataPreview: data.slice(0, 5), // Store first 5 rows for preview
        columns,
        analysisCount: 0,
      };

      // Store full data temporarily for analysis
      sessionStorage.setItem(`file_data_${fileUpload.id}`, JSON.stringify(data));

      saveFileUpload(fileUpload);
      onFileUploaded(fileUpload);
      setSuccess(`Successfully uploaded ${file.name} with ${data.length} rows and ${columns.length} columns`);
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload file');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload Excel File</h2>
      
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          isDragging
            ? 'border-blue-400 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center">
          <div className={`p-4 rounded-full mb-4 ${isDragging ? 'bg-blue-100' : 'bg-gray-100'}`}>
            {isUploading ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            ) : (
              <FileSpreadsheet className={`h-8 w-8 ${isDragging ? 'text-blue-600' : 'text-gray-600'}`} />
            )}
          </div>
          
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {isUploading ? 'Processing...' : 'Upload Excel File'}
          </h3>
          
          <p className="text-sm text-gray-600 mb-4">
            Drag and drop your Excel file here, or click to browse
          </p>
          
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              isUploading
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
            }`}
          >
            <Upload className="h-4 w-4 inline mr-2" />
            Select File
          </button>
          
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFileSelect}
            className="hidden"
          />
          
          <p className="text-xs text-gray-500 mt-2">
            Supports .xlsx and .xls files up to 10MB
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-center space-x-2 text-red-600 bg-red-50 p-3 rounded-md">
          <AlertCircle className="h-4 w-4" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {success && (
        <div className="mt-4 flex items-center space-x-2 text-green-600 bg-green-50 p-3 rounded-md">
          <CheckCircle className="h-4 w-4" />
          <span className="text-sm">{success}</span>
        </div>
      )}
    </div>
  );
};