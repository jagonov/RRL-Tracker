import React from 'react';
import { DriveFile } from '../types';
import { HardDrive, MoreVertical, Image, Clock, Cloud, ExternalLink } from 'lucide-react';

interface DriveViewProps {
  files: DriveFile[];
  isConnected?: boolean;
  onFileClick: (file: DriveFile) => void;
}

const DriveView: React.FC<DriveViewProps> = ({ files, isConnected, onFileClick }) => {
  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className={`px-6 py-4 border-b border-slate-100 flex items-center justify-between ${isConnected ? 'bg-indigo-50/50' : 'bg-blue-50/50'}`}>
         <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isConnected ? 'bg-indigo-100 text-indigo-600' : 'bg-blue-100 text-blue-600'}`}>
            {isConnected ? <Cloud size={20} /> : <HardDrive size={20} />}
          </div>
          <div>
            <h2 className="font-semibold text-slate-800">{isConnected ? 'My Drive' : 'Receipt Archive'}</h2>
            <p className="text-xs text-slate-500">
              {isConnected ? 'Google Drive • /Receipts/2025' : 'Local Storage • /Receipts/2025'}
            </p>
          </div>
        </div>
        {isConnected && (
            <a 
            href="https://drive.google.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs font-medium px-3 py-1.5 rounded-full transition-colors flex items-center gap-1 text-indigo-700 bg-indigo-100 hover:bg-indigo-200"
            >
            <ExternalLink size={12} /> Open Drive
            </a>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {files.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-3">
             {isConnected ? <Cloud size={32} className="opacity-20" /> : <HardDrive size={32} className="opacity-20" />}
             <p className="text-sm">No files uploaded</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {files.map((file) => (
              <div 
                key={file.id} 
                onClick={() => onFileClick(file)}
                className="group relative bg-slate-50 border border-slate-200 rounded-xl p-3 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer"
              >
                <div className="aspect-square bg-slate-200 rounded-lg mb-3 overflow-hidden relative">
                    <img src={file.thumbnail} alt={file.name} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                    {isConnected && (
                      <div className="absolute bottom-1 right-1 bg-white/90 p-1 rounded-full text-green-600">
                        <Cloud size={10} fill="currentColor" />
                      </div>
                    )}
                </div>
                <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-slate-700 text-xs truncate" title={file.name}>{file.name}</h4>
                        <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                           <Clock size={10} /> {file.uploadDate.toLocaleDateString()}
                        </p>
                    </div>
                    <button className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-200">
                        <MoreVertical size={14} />
                    </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DriveView;