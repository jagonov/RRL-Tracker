import React, { useState, useCallback } from 'react';
import ChatInterface from './components/ChatInterface';
import SheetView from './components/SheetView';
import DriveView from './components/DriveView';
import { ChatMessage, MessageType, SheetRow, DriveFile } from './types';
import { parseReceiptImage } from './services/geminiService';
import { Layout, Zap, MessageSquare, Database, Link2, CheckCircle2, X } from 'lucide-react';

const App: React.FC = () => {
  // State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      type: MessageType.BOT,
      text: "Hello! I'm your Automation Agent. Send me a receipt image, and I'll automatically:\n1. Upload it to Drive\n2. Extract OR #, TIN, Supplier & Amount\n3. Add it to your Expenses Sheet",
      timestamp: new Date(),
    }
  ]);
  const [rows, setRows] = useState<SheetRow[]>([]);
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'sheet' | 'drive'>('sheet');
  const [mobileView, setMobileView] = useState<'chat' | 'data'>('chat');
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [viewingFile, setViewingFile] = useState<DriveFile | null>(null);

  // Helpers
  const generateId = () => Math.random().toString(36).substring(2, 9);
  
  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleConnectGoogle = () => {
    if (isGoogleConnected) {
      setIsGoogleConnected(false);
      setMessages(prev => [...prev, {
        id: generateId(),
        type: MessageType.BOT,
        text: "Disconnected from Google Account. Reverting to local storage mode.",
        timestamp: new Date()
      }]);
      return;
    }

    setIsConnecting(true);
    // Simulate OAuth delay
    setTimeout(() => {
      setIsGoogleConnected(true);
      setIsConnecting(false);
      setMessages(prev => [...prev, {
        id: generateId(),
        type: MessageType.BOT,
        text: "✅ **Integration Successful!**\n\nConnected to **jrjagonob@gmail.com**.\n\n• Receipts will auto-upload to **Google Drive / Receipts**\n• Data will sync to **Google Sheets / Expenses_2025**",
        timestamp: new Date()
      }]);
    }, 1500);
  };

  // Handlers
  const handleUserMessage = (text: string) => {
    const newUserMsg: ChatMessage = {
      id: generateId(),
      type: MessageType.USER,
      text,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newUserMsg]);
    
    // Simple response for text-only messages
    setTimeout(() => {
        setMessages(prev => [...prev, {
            id: generateId(),
            type: MessageType.BOT,
            text: "I specialize in receipts! Please upload an image if you want me to process expenses.",
            timestamp: new Date()
        }]);
    }, 1000);
  };

  const handleFileUpload = async (file: File) => {
    try {
      setIsProcessing(true);
      const base64 = await convertFileToBase64(file);

      // 1. Add User Message with Image
      const userMsgId = generateId();
      const userMsg: ChatMessage = {
        id: userMsgId,
        type: MessageType.USER,
        text: `Uploaded receipt: ${file.name}`,
        image: base64,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, userMsg]);

      // 2. Add "Thinking" Message
      const thinkingMsgId = generateId();
      setMessages(prev => [...prev, {
        id: thinkingMsgId,
        type: MessageType.BOT,
        text: isGoogleConnected 
          ? "Uploading to Drive (jrjagonob@gmail.com) and scanning..."
          : "Scanning for OR Number, TIN, and Supplier details...",
        timestamp: new Date(),
        isThinking: true
      }]);

      // 3. Simulate Drive Upload (Immediate)
      const newFile: DriveFile = {
        id: generateId(),
        name: file.name,
        thumbnail: base64,
        uploadDate: new Date(),
        size: `${(file.size / 1024).toFixed(1)} KB`
      };
      setFiles(prev => [newFile, ...prev]);

      // 4. Parse with Gemini
      const receiptData = await parseReceiptImage(base64);

      // 5. Update Sheet
      const newRow: SheetRow = {
        ...receiptData,
        id: generateId(),
        fileReference: newFile.id
      };
      setRows(prev => [newRow, ...prev]);

      // 6. Final Bot Response
      setMessages(prev => {
        const filtered = prev.filter(m => m.id !== thinkingMsgId);
        return [...filtered, {
          id: generateId(),
          type: MessageType.BOT,
          text: `✅ **Extraction Complete!**\n\n**Supplier:** ${receiptData.supplierName}\n**Address:** ${receiptData.supplierAddress || 'N/A'}\n**Amount:** ${receiptData.currency}${receiptData.receiptAmount}\n**OR Number:** ${receiptData.orNumber || 'N/A'}\n**TIN:** ${receiptData.tin || 'N/A'}\n\n${isGoogleConnected ? "Synced to Google Sheets & Drive (jrjagonob@gmail.com)." : "Added to local Expenses sheet."}`,
          timestamp: new Date()
        }];
      });

    } catch (error) {
      console.error(error);
      setMessages(prev => {
        const filtered = prev.filter(m => !m.isThinking); 
        return [...filtered, {
          id: generateId(),
          type: MessageType.BOT,
          text: "Sorry, I encountered an error parsing that receipt. Please ensure the image is clear and contains visible text.",
          timestamp: new Date()
        }];
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="h-screen w-full flex flex-col bg-slate-100">
        {/* Top Navbar */}
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 shrink-0 z-20">
            <div className="flex items-center gap-2">
                <div className="bg-indigo-600 p-1.5 rounded-lg text-white">
                    <Zap size={18} fill="currentColor" />
                </div>
                <h1 className="font-bold text-slate-800 text-lg tracking-tight">AutoReceipt<span className="text-indigo-600">Flow</span></h1>
            </div>
            
            {/* Desktop Connect Button */}
            <div className="flex items-center gap-4">
                <button 
                  onClick={handleConnectGoogle}
                  disabled={isConnecting}
                  className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    isGoogleConnected 
                      ? 'bg-green-100 text-green-700 border border-green-200 hover:bg-green-200' 
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {isConnecting ? (
                     <span>Connecting...</span>
                  ) : isGoogleConnected ? (
                    <>
                      <CheckCircle2 size={14} />
                      Connected
                    </>
                  ) : (
                    <>
                      <Link2 size={14} />
                      Connect Google
                    </>
                  )}
                </button>
                <div className="hidden md:block text-xs font-medium px-3 py-1 bg-slate-100 rounded-full text-slate-600 border border-slate-200">
                    Workspace: {isGoogleConnected ? 'jrjagonob@gmail.com' : 'Personal'}
                </div>
            </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 flex overflow-hidden p-0 md:p-4 gap-4 relative">
            {/* Left Panel: Chat (Mobile: Conditional, Desktop: 1/3) */}
            <div className={`w-full md:w-1/3 lg:w-[400px] flex-col h-full shrink-0 ${mobileView === 'chat' ? 'flex' : 'hidden'} md:flex`}>
                <ChatInterface 
                    messages={messages} 
                    onSendMessage={handleUserMessage}
                    onFileUpload={handleFileUpload}
                    isProcessing={isProcessing}
                />
            </div>

            {/* Right Panel: Apps (Mobile: Conditional, Desktop: Remaining) */}
            <div className={`w-full flex-1 flex-col h-full min-w-0 gap-4 ${mobileView === 'data' ? 'flex' : 'hidden'} md:flex`}>
                {/* Apps Navigation/Tabs (Desktop & Mobile) */}
                <div className="bg-white p-2 md:p-1 md:bg-white/50 md:backdrop-blur-sm md:rounded-xl flex gap-1 w-full md:w-fit border-b md:border border-slate-200 shadow-sm md:shadow-none">
                    <button 
                        onClick={() => setActiveTab('sheet')}
                        className={`flex-1 md:flex-none justify-center px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'sheet' ? 'bg-emerald-50 text-emerald-600 md:bg-white md:shadow-sm' : 'text-slate-500 hover:bg-slate-50 md:hover:bg-white/50'}`}
                    >
                        <Layout size={16} /> {isGoogleConnected ? 'Google Sheets' : 'Spreadsheet'}
                    </button>
                    <button 
                         onClick={() => setActiveTab('drive')}
                         className={`flex-1 md:flex-none justify-center px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'drive' ? 'bg-blue-50 text-blue-600 md:bg-white md:shadow-sm' : 'text-slate-500 hover:bg-slate-50 md:hover:bg-white/50'}`}
                    >
                        <Layout size={16} /> {isGoogleConnected ? 'Google Drive' : 'Drive Storage'}
                    </button>
                </div>

                {/* Mobile Connect Button (Visible only on mobile in data view) */}
                <div className="md:hidden px-2 mb-2">
                   <button 
                    onClick={handleConnectGoogle}
                    className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all border ${
                      isGoogleConnected 
                        ? 'bg-green-50 text-green-700 border-green-200' 
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                     {isGoogleConnected ? 'Connected: jrjagonob@gmail.com' : 'Connect Google Account'}
                  </button>
                </div>

                {/* Active View */}
                <div className="flex-1 min-h-0 px-2 pb-2 md:px-0 md:pb-0">
                    {activeTab === 'sheet' ? (
                        <SheetView rows={rows} isConnected={isGoogleConnected} />
                    ) : (
                        <DriveView files={files} isConnected={isGoogleConnected} onFileClick={setViewingFile} />
                    )}
                </div>
            </div>
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <nav className="md:hidden h-16 bg-white border-t border-slate-200 flex justify-around items-center shrink-0 z-50 safe-area-bottom shadow-[0_-2px_10px_rgba(0,0,0,0.03)]">
            <button 
                onClick={() => setMobileView('chat')}
                className={`flex flex-col items-center gap-1 p-2 w-full transition-colors ${mobileView === 'chat' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
                <MessageSquare size={20} />
                <span className="text-[10px] font-medium">Assistant</span>
            </button>
            <button 
                onClick={() => setMobileView('data')}
                className={`flex flex-col items-center gap-1 p-2 w-full transition-colors ${mobileView === 'data' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
                <Database size={20} />
                <span className="text-[10px] font-medium">Data & Files</span>
            </button>
        </nav>

        {/* File Preview Modal */}
        {viewingFile && (
            <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-xl overflow-hidden flex flex-col shadow-2xl">
                    <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
                         <div className="flex items-center gap-3">
                             <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
                                 <Layout size={20} />
                             </div>
                             <div>
                                 <h3 className="font-semibold text-slate-800">{viewingFile.name}</h3>
                                 <p className="text-xs text-slate-500">{viewingFile.size} • {viewingFile.uploadDate.toLocaleDateString()}</p>
                             </div>
                         </div>
                         <button 
                            onClick={() => setViewingFile(null)}
                            className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
                         >
                             <X size={20} />
                         </button>
                    </div>
                    <div className="flex-1 bg-slate-900 flex items-center justify-center p-4 overflow-hidden">
                        <img 
                            src={viewingFile.thumbnail} 
                            alt={viewingFile.name} 
                            className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
                        />
                    </div>
                    {isGoogleConnected && (
                         <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-end">
                            <a 
                                href="https://drive.google.com" 
                                target="_blank" 
                                rel="noreferrer"
                                className="text-xs font-medium px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                            >
                                Open in Google Drive
                            </a>
                         </div>
                    )}
                </div>
            </div>
        )}
    </div>
  );
};

export default App;