import { useRef, useState } from 'react';

export default function UploadZone({ onUpload, loading, courseName, onCourseNameChange }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  function handleFileSelect(file) {
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      alert('Please select a PDF syllabus.');
      return;
    }

    setSelectedFile(file);
  }

  function handleUploadClick() {
    if (!selectedFile || loading) return;
    onUpload(selectedFile);
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-1">
        <h2 className="text-lg font-semibold text-slate-900">Upload syllabus (PDF)</h2>
        <p className="text-sm text-slate-500">Works with syllabi in any language.</p>
      </div>

      <div className="mb-4 mt-4">
        <label htmlFor="courseName" className="mb-1 block text-sm font-medium text-slate-700">
          Class name
        </label>
        <input
          id="courseName"
          type="text"
          value={courseName}
          onChange={(e) => onCourseNameChange(e.target.value)}
          placeholder="e.g. CS 101 - Intro to Programming"
          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none ring-brand-500 focus:ring-2"
        />
        <p className="mt-1 text-xs text-slate-500">
          This name appears on the calendar next to each assignment.
        </p>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFileSelect(e.dataTransfer.files[0]);
        }}
        className={`rounded-2xl border-2 border-dashed px-6 py-8 transition ${
          dragOver ? 'border-brand-500 bg-brand-50' : 'border-slate-200 bg-slate-50'
        }`}
      >
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-2xl">
            📄
          </div>
          <p className="text-base font-semibold text-slate-800">Drop your syllabus PDF here</p>
          <p className="mt-1 text-sm text-slate-500">or choose a file below (max 10 MB)</p>

          {selectedFile && (
            <p className="mt-3 rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm">
              Selected: {selectedFile.name}
            </p>
          )}

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={loading}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              Choose PDF
            </button>
            <button
              type="button"
              onClick={handleUploadClick}
              disabled={!selectedFile || loading || !courseName.trim()}
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Processing…' : 'Upload Syllabus'}
            </button>
          </div>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => handleFileSelect(e.target.files?.[0])}
      />
    </section>
  );
}
