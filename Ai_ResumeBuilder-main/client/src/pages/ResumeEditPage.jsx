import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { FileText, Edit3, Loader, AlertCircle, Download, Share2, Save, Sparkles } from 'lucide-react';

const ResumeEditPage = () => {
  const location = useLocation();
  const { file, content } = location.state || {};

  const [editedContent, setEditedContent] = useState(content || '');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const handleManualEdit = (e) => {
    setEditedContent(e.target.value);
  };

  const enhanceWithAI = async () => {
    if (!file) {
      setError('No file to enhance. Please go back and upload one.');
      return;
    }

    setIsProcessing(true);
    setError('');

    const formData = new FormData();
    formData.append('resumeFile', file);

    try {
      const res = await fetch('http://localhost:5000/api/enhance', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const result = await res.json();
      const cleanedText = result.enhanced.replace(/\*/g, '').trim();
      setEditedContent(cleanedText);
    } catch (err) {
      setError('AI Enhance failed. ' + (err.message || ''));
    } finally {
      setIsProcessing(false);
    }
  };

  // ---- BUTTON HANDLERS ----
  const handleSave = () => {
    localStorage.setItem("resumeContent", editedContent);
    alert("✅ Resume saved locally!");
  };

  const handleDownload = () => {
    const blob = new Blob([editedContent], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "resume.txt";
    link.click();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "My Resume",
          text: editedContent.substring(0, 100) + "...",
        });
      } catch (err) {
        alert("Sharing cancelled.");
      }
    } else {
      navigator.clipboard.writeText(editedContent);
      alert("📋 Resume copied to clipboard!");
    }
  };

  if (!file) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-emerald-50 via-gray-100 to-emerald-100">
        <div className="bg-white/80 backdrop-blur-md rounded-2xl p-10 shadow-2xl text-center max-w-md mx-auto border border-gray-200">
          <AlertCircle className="text-red-500 mx-auto mb-4" size={56} />
          <h2 className="text-3xl font-bold mb-3 text-gray-800">Resume Not Found</h2>
          <p className="text-gray-600 text-lg">Please go back to the upload page and upload a resume.</p>
        </div>
      </div>
    );
  }

  const isPDF = file && file.type === 'application/pdf';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-emerald-50 to-emerald-100 p-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header / Toolbar */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 flex items-center">
            <FileText className="mr-2 text-emerald-600" /> ResumeCraft
          </h1>
          <div className="flex space-x-3">
            <button 
              onClick={handleSave}
              className="px-5 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition flex items-center gap-2"
            >
              <Save size={18}/> Save
            </button>
            <button 
              onClick={handleDownload}
              className="px-5 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition flex items-center gap-2"
            >
              <Download size={18}/> Download
            </button>
            <button 
              onClick={handleShare}
              className="px-5 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition flex items-center gap-2"
            >
              <Share2 size={18}/> Share
            </button>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-gray-200">
          
          {/* AI Enhance + Manual Edit Buttons */}
          <div className="flex justify-center gap-4 mb-8">
            <button 
              onClick={enhanceWithAI} 
              disabled={isProcessing}
              className="w-1/2 bg-gradient-to-r from-orange-500 to-emerald-500 text-white py-3 rounded-xl font-semibold shadow-md hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <Loader className="animate-spin mr-2" size={22} />
              ) : (
                <Sparkles className="mr-2" size={22} />
              )}
              {isProcessing ? 'Enhancing...' : '✨ AI Enhance'}
            </button>

            <button 
              onClick={() => alert("✏️ Manual editing is below in the text area!")}
              className="w-1/2 bg-gray-200 text-gray-800 py-3 rounded-xl font-semibold shadow-md hover:shadow-lg hover:scale-105 transition-all flex items-center justify-center"
            >
              <Edit3 className="mr-2" size={22} /> Manual Edit
            </button>
          </div>

          {/* Error Box */}
          {error && (
            <div className="mt-4 p-5 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-3 shadow-sm mb-6">
              <AlertCircle className="text-red-500 mt-0.5" size={22} />
              <div>
                <h4 className="font-semibold text-red-800 text-lg">Enhancement Error</h4>
                <p className="text-sm text-red-600 mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            
            {/* Manual Edit */}
            <div className="flex flex-col">
              <h3 className="text-xl font-bold text-gray-800 mb-3 flex items-center">
                📝 Manual Edit
              </h3>
              <div className="bg-gray-50 border rounded-xl shadow-inner p-4 h-[700px]">
                <textarea 
                  value={editedContent}
                  onChange={handleManualEdit}
                  className="w-full h-full bg-transparent resize-none font-mono text-sm text-gray-800 leading-relaxed outline-none"
                  placeholder="Start editing your resume here..."
                />
              </div>
            </div>

            {/* PDF Preview */}
            <div className="flex flex-col">
              <h3 className="text-xl font-bold text-gray-800 mb-3 flex items-center">
                📄 PDF Preview
              </h3>
              {isPDF ? (
                <div className="bg-gray-50 border rounded-xl shadow-lg overflow-hidden h-[700px]">
                  <iframe 
                    src={URL.createObjectURL(file)}
                    title="Resume Preview"
                    className="w-full h-full border-none"
                  />
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="p-10 text-center text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                    <FileText size={52} className="mx-auto mb-4 text-gray-400" />
                    <p className="text-lg">PDF preview is available for PDF documents only.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeEditPage;
