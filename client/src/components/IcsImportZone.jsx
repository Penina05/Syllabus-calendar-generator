import { useRef, useState } from 'react';

export default function IcsImportZone({ onImport, loading, courseName, onCourseNameChange }) {
  const inputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);

  function handleFileSelect(file) {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.ics')) {
      alert('Please select an .ics calendar file.');
      return;
    }

    setSelectedFile(file);
  }

  function handleImportClick() {
    if (!selectedFile || loading) return;
    onImport(selectedFile);
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-1">
        <h2 className="text-lg font-semibold text-slate-900">Import .ics calendar</h2>
        <p className="text-sm text-slate-500">
          Upload an existing .ics file, then export everything to Google Calendar.
        </p>
      </div>

      <div className="mb-4 mt-4">
        <label htmlFor="icsCourseName" className="mb-1 block text-sm font-medium text-slate-700">
          Class name (optional)
        </label>
        <input
          id="icsCourseName"
          type="text"
          value={courseName}
          onChange={(e) => onCourseNameChange(e.target.value)}
          placeholder="Used if events have no class name"
          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none ring-brand-500 focus:ring-2"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          Choose .ics file
        </button>
        <button
          type="button"
          onClick={handleImportClick}
          disabled={!selectedFile || loading}
          className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Importing…' : 'Import Calendar'}
        </button>
        {selectedFile && (
          <span className="text-sm text-slate-500">Selected: {selectedFile.name}</span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".ics,text/calendar"
        className="hidden"
        onChange={(e) => handleFileSelect(e.target.files?.[0])}
      />
    </section>
  );
}
