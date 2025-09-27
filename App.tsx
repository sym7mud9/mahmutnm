import React, { useState, useCallback } from 'react';
import { ImageFile } from './types';
import { editImage } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import { SparklesIcon, LoadingSpinnerIcon, ErrorIcon, DownloadIcon } from './components/IconComponents';

const App: React.FC = () => {
  const [sourceImage, setSourceImage] = useState<ImageFile | null>(null);
  const [destinationImage, setDestinationImage] = useState<ImageFile | null>(null);
  const [prompt, setPrompt] = useState<string>('ضع العنصر من الصورة الأولى في الصورة الثانية، واستبدل العنصر الأصلي.');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fileToBase64 = (file: File): Promise<ImageFile> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve({
          base64,
          mimeType: file.type,
          name: file.name
        });
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleSourceUpload = useCallback(async (file: File | null) => {
    if (file) {
      setSourceImage(await fileToBase64(file));
    } else {
      setSourceImage(null);
    }
  }, []);

  const handleDestinationUpload = useCallback(async (file: File | null) => {
    if (file) {
      setDestinationImage(await fileToBase64(file));
    } else {
      setDestinationImage(null);
    }
  }, []);

  const handleSubmit = async () => {
    if (!sourceImage || !destinationImage || !prompt) {
      setError('يرجى تحميل الصورتين وكتابة وصف للدمج.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    try {
      const resultBase64 = await editImage(sourceImage, destinationImage, prompt);
      if(resultBase64) {
        setGeneratedImage(`data:image/png;base64,${resultBase64}`);
      } else {
        setError('لم يتمكن الذكاء الاصطناعي من إنشاء صورة. حاول مرة أخرى بوصف مختلف.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ غير متوقع.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = 'generated-image.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isGenerateDisabled = !sourceImage || !destinationImage || !prompt || isLoading;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans p-4 sm:p-6 lg:p-8" dir="rtl">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            الصور بالذكاء الاصطناعي
          </h1>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Section */}
          <div className="lg:col-span-1 flex flex-col gap-6 bg-gray-800/50 p-6 rounded-2xl shadow-lg border border-gray-700">
            <ImageUploader 
              id="source-image"
              label="الصورة المصدر (العنصر المراد إضافته)" 
              onImageUpload={handleSourceUpload} 
              image={sourceImage} 
            />
            <ImageUploader 
              id="destination-image"
              label="الصورة الهدف (الخلفية)" 
              onImageUpload={handleDestinationUpload}
              image={destinationImage}
            />
          </div>

          {/* Controls and Result Section */}
          <div className="lg:col-span-2 flex flex-col gap-6 bg-gray-800/50 p-6 rounded-2xl shadow-lg border border-gray-700">
            <div>
              <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
                وصف التعديل المطلوب
              </label>
              <textarea
                id="prompt"
                rows={4}
                className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="صف ما تريد فعله بالصور..."
              />
            </div>
            
            <button
              onClick={handleSubmit}
              disabled={isGenerateDisabled}
              className={`w-full flex items-center justify-center gap-2 px-6 py-3 font-semibold rounded-lg text-white transition-all duration-300 ease-in-out
                ${isGenerateDisabled 
                  ? 'bg-gray-600 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-pink-500 transform hover:scale-105'
                }`}
            >
              {isLoading ? (
                <>
                  <LoadingSpinnerIcon />
                  جاري الإنشاء...
                </>
              ) : (
                <>
                  <SparklesIcon />
                  إنشاء الصورة
                </>
              )}
            </button>

            <div className="flex-grow bg-gray-900/70 border border-dashed border-gray-600 rounded-xl flex items-center justify-center min-h-[300px] lg:min-h-[450px] p-4">
              {isLoading && (
                <div className="text-center">
                   <LoadingSpinnerIcon className="h-12 w-12 mx-auto" />
                  <p className="mt-4 text-gray-400">يقوم الذكاء الاصطناعي بمعالجة طلبك...</p>
                </div>
              )}
              {error && (
                <div className="text-center text-red-400">
                  <ErrorIcon className="h-12 w-12 mx-auto"/>
                  <p className="font-semibold mt-2">حدث خطأ</p>
                  <p className="text-sm">{error}</p>
                </div>
              )}
              {generatedImage && !isLoading && (
                <img src={generatedImage} alt="Generated result" className="max-w-full max-h-full object-contain rounded-lg" />
              )}
              {!isLoading && !error && !generatedImage && (
                <div className="text-center text-gray-500">
                  <p>ستظهر الصورة النهائية هنا</p>
                </div>
              )}
            </div>
            
            {generatedImage && !isLoading && (
              <button
                onClick={handleDownload}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 font-semibold rounded-lg text-white transition-all duration-300 ease-in-out bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-green-500 transform hover:scale-105"
              >
                <DownloadIcon />
                تنزيل الصورة
              </button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;