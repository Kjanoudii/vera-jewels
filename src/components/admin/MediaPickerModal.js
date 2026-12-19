"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";

let _cachedFiles = null;

async function fetchAllFiles(signal) {
  const res = await fetch("/api/upload/list", { signal });
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let lineBuf = "";
  const all = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    lineBuf += decoder.decode(value, { stream: true });
    const lines = lineBuf.split("\n");
    lineBuf = lines.pop();
    for (const line of lines) {
      if (!line.trim()) continue;
      try { all.push(JSON.parse(line)); } catch {}
    }
  }
  return all;
}

export default function MediaPickerModal({ onSelect, onClose, multiple = false }) {
  const [files, setFiles]       = useState(_cachedFiles ?? []);
  const [query, setQuery]       = useState("");
  const [selected, setSelected] = useState([]);
  const [loading, setLoading]   = useState(!_cachedFiles);
  const [visible, setVisible]   = useState(20);

  useEffect(() => {
    if (_cachedFiles) return;
    const controller = new AbortController();
    fetchAllFiles(controller.signal)
      .then(all => { _cachedFiles = all; setFiles(all); })
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const filtered = query ? files.filter(f => f.name.toLowerCase().includes(query.toLowerCase())) : files;
  const page = filtered.slice(0, visible);

  function toggle(url) {
    if (!multiple) { onSelect([url]); onClose(); return; }
    setSelected(prev => prev.includes(url) ? prev.filter(u => u !== url) : [...prev, url]);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded shadow-xl w-full max-w-3xl max-h-[85vh] flex flex-col">

        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <p className="text-sm font-light text-gray-800">
            Media Library
            {files.length > 0 && <span className="ml-2 text-xs text-gray-400">{files.length} files</span>}
          </p>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-gray-100">
          <input autoFocus value={query} onChange={e => { setQuery(e.target.value); setVisible(20); }} placeholder="Search files..." className="w-full border border-gray-200 px-3 py-2 text-sm font-light outline-none focus:border-topbar transition-colors" />
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <p className="text-sm text-gray-400 text-center py-12">Loading...</p>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-12">No files found.</p>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {page.map(file => {
                const isSelected = selected.includes(file.url);
                return (
                  <div
                    key={file.url}
                    onClick={() => toggle(file.url)}
                    className={`relative aspect-square rounded overflow-hidden border-2 cursor-pointer transition-colors bg-gray-50 ${isSelected ? "border-topbar" : "border-transparent hover:border-gray-300"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={file.thumbUrl ?? file.url} alt={file.name} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                    {isSelected && (
                      <div className="absolute inset-0 bg-topbar/20 flex items-center justify-center">
                        <div className="bg-topbar rounded-full w-5 h-5 flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          {filtered.length > visible && (
            <div className="mt-4 flex justify-center">
              <button onClick={() => setVisible(v => v + 20)} className="text-xs font-light text-gray-500 border border-gray-200 px-5 py-2 hover:border-topbar hover:text-topbar transition-colors">
                Load more ({filtered.length - visible} remaining)
              </button>
            </div>
          )}
        </div>

        {multiple && (
          <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-between">
            <p className="text-xs text-gray-400">{selected.length} selected</p>
            <button disabled={selected.length === 0} onClick={() => { onSelect(selected); onClose(); }} className="bg-topbar text-white text-xs tracking-widest uppercase px-5 py-2 hover:opacity-90 transition-opacity disabled:opacity-40">
              Insert
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
