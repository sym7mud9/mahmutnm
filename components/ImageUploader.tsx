
import React, { useCallback, useState } from 'react';
import { ImageFile } from '../types';
import { UploadIcon, TrashIcon } from './IconComponents';

interface ImageUploaderProps {
  id: string;
  label: string;
  onImageUpload: (file: File | null) => void;
  image: ImageFile | null;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ id, label, onImageUpload, image }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  
  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onImageUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };

  const handleClearImage = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault(); // Prevent label click
    onImageUpload(null);
    const input = document.getElementById(id) as HTMLInputElement;
    if (input) {
      input.value = '';
    }
  };

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
      <div className="relative">
        {image ? (
          <div className="relative group">
            <img 
              src={`data:${image.mimeType};base64,${image.base64}`} 
              alt={image.name}
              className="w-full h-48 object-cover rounded-lg border-2 border-gray-600"
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-center justify-center rounded-lg">
              <button
                onClick={handleClearImage}
                className="opacity-0 group-hover:opacity-100 p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-opacity"
                aria-label="Remove image"
              >
                <TrashIcon />
              </button>
            </div>
          </div>
        ) : (
          <label
            htmlFor={id}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`flex justify-center items-center w-full h-48 px-6 pt-5 pb-6 border-2 border-dashed rounded-lg cursor-pointer
              ${isDragging ? 'border-purple-400 bg-gray-700/50' : 'border-gray-600 hover:border-gray-500'}
              transition-colors duration-300
            `}
          >
            <div className="space-y-1 text-center">
              <UploadIcon />
              <div className="flex text-sm text-gray-400">
                <p className="pl-1">اسحب وأفلت الصورة هنا، أو انقر للاختيار</p>
              </div>
              <p className="text-xs text-gray-500">PNG, JPG, WEBP</p>
            </div>
            <input 
              id={id} 
              name={id} 
              type="file" 
              className="sr-only" 
              accept="image/png, image/jpeg, image/webp"
              onChange={handleFileChange} 
            />
          </label>
        )}
      </div>
    </div>
  );
};

export default ImageUploader;
