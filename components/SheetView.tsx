import React from 'react';
import { SheetRow } from '../types';
import { FileSpreadsheet, ExternalLink, Hash, FileText, MapPin, Building2, DollarSign } from 'lucide-react';

interface SheetViewProps {
  rows: SheetRow[];
  isConnected?: boolean;
}

const SheetView: React.FC<SheetViewProps> = ({ rows, isConnected }) => {
  
  // Helper to render text or the styled N/A if missing/uninterpretable
  const renderCell = (value: string | undefined | null) => {
    if (!value || value === 'N/A') {
      return <span className="text-slate-300 italic">N/A</span>;
    }
    return value;
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className={`px-6 py-4 border-b border-slate-100 flex items-center justify-between ${isConnected ? 'bg-green-50/50' : 'bg-emerald-50/50'}`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isConnected ? 'bg-green-100 text-green-700' : 'bg-emerald-100 text-emerald-600'}`}>
            <FileSpreadsheet size={20} />
          </div>
          <div>
            <h2 className="font-semibold text-slate-800">{isConnected ? 'Expenses_2025' : 'Expenses Sheet'}</h2>
            <p className="text-xs text-slate-500">
              {isConnected ? 'Google Sheets • Live Sync' : `Last updated: ${new Date().toLocaleTimeString()}`}
            </p>
          </div>
        </div>
        <a 
          href="https://docs.google.com/spreadsheets" 
          target="_blank" 
          rel="noopener noreferrer"
          className={`text-xs font-medium px-3 py-1.5 rounded-full transition-colors flex items-center gap-1 ${
          isConnected 
            ? 'text-green-700 bg-green-100 hover:bg-green-200' 
            : 'text-emerald-700 bg-emerald-100 hover:bg-emerald-200'
        }`}>
          <ExternalLink size={12} /> {isConnected ? 'Open in Sheets' : 'Open Sheet'}
        </a>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 sticky top-0 z-10 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <tr>
              <th className="px-6 py-3 border-b border-slate-200 w-12 text-center">#</th>
              <th className="px-6 py-3 border-b border-slate-200">
                <div className="flex items-center gap-1"><Hash size={12} /> OR Number</div>
              </th>
              <th className="px-6 py-3 border-b border-slate-200">
                <div className="flex items-center gap-1"><FileText size={12} /> TIN</div>
              </th>
              <th className="px-6 py-3 border-b border-slate-200">
                <div className="flex items-center gap-1"><Building2 size={12} /> Supplier Name</div>
              </th>
              <th className="px-6 py-3 border-b border-slate-200">
                <div className="flex items-center gap-1"><MapPin size={12} /> Supplier Address</div>
              </th>
              <th className="px-6 py-3 border-b border-slate-200 text-right">
                <div className="flex items-center justify-end gap-1"><DollarSign size={12} /> Receipt Amount</div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center gap-2">
                    <FileSpreadsheet size={32} className="opacity-20" />
                    <p>No entries yet. Process a receipt to add data.</p>
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr key={row.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-6 py-4 text-center text-slate-400 text-xs">{index + 1}</td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                    {renderCell(row.orNumber)}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                    {renderCell(row.tin)}
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900">
                    {row.supplierName}
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-600 max-w-[200px] truncate" title={row.supplierAddress}>
                    {renderCell(row.supplierAddress)}
                  </td>
                  <td className="px-6 py-4 text-right font-mono font-medium text-emerald-600">
                    {row.currency}{row.receiptAmount.toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SheetView;