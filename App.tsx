import React, { useState, useRef, useEffect, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import 'pdfjs-dist/build/pdf.worker.mjs';

import { 
  UpdateItem, 
  ActivityItem,
  Article
} from './types';
import { 
  HomeIcon, 
  CompassIcon, 
  UserIcon, 
  StarIcon, 
  TeamIcon, 
  SearchIcon, 
  BellIcon, 
  UploadCloudIcon, 
  EyeIcon, 
  PencilIcon,
  ArrowUpIcon,
  DocumentPlusIcon,
  CheckCircleIcon,
} from './components/Icons';
import LoadingSpinner from './components/LoadingSpinner';
import ArticleEditor from './components/ArticleEditor';
import { askQuestion, processAndStoreDocument } from './services/geminiService';


// Helper function to get a random gradient
const getRandomGradient = () => {
    const gradients = [
      'from-blue-400 to-indigo-500',
      'from-green-400 to-teal-500',
      'from-yellow-400 to-orange-500',
      'from-purple-400 to-pink-500',
    ];
    return gradients[Math.floor(Math.random() * gradients.length)];
};


// Main App Component
const App: React.FC = () => {
  const [view, setView] = useState<'dashboard' | 'editor' | 'placeholder'>('dashboard');
  const [placeholderPage, setPlaceholderPage] = useState<string>('');
  
  const [updates, setUpdates] = useState<UpdateItem[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [knowledgeBase, setKnowledgeBase] = useState<string>('');

  const [showSuccessBanner, setShowSuccessBanner] = useState<boolean>(false);

  const handleKnowledgeAdded = (title: string, processedContent: string) => {
      // Update knowledge base
      setKnowledgeBase(prev => `${prev}\n\n--- [문서: ${title}] ---\n${processedContent}`);

      // Create new update and activity items
      const newUpdate: UpdateItem = {
          id: Date.now().toString(),
          title,
          author: '김지식', // Assuming a logged-in user
          time: '방금 전',
          bgColor: getRandomGradient(),
      };
      const newActivity: ActivityItem = {
          id: Date.now().toString(),
          type: 'uploaded',
          title,
          time: '방금 전',
      };

      // Update states
      setUpdates(prev => [newUpdate, ...prev]);
      setActivities(prev => [newActivity, ...prev]);
  };

  const handleSaveArticle = async (articleData: { title: string; content: string }) => {
    const processedContent = await processAndStoreDocument(articleData.content, articleData.title);
    handleKnowledgeAdded(articleData.title, processedContent);
    
    setView('dashboard');
    setShowSuccessBanner(true);
    setTimeout(() => setShowSuccessBanner(false), 2000);
  };
  
  // Navigation handler
  const handleNavClick = (page: string) => {
    if (page === 'home') {
      setView('dashboard');
    } else {
      setPlaceholderPage(page);
      setView('placeholder');
    }
  };

  const Sidebar = () => (
    <aside className="w-64 bg-base-100 flex-col hidden sm:flex border-r border-base-300">
      <div className="p-6">
        <h1 className="text-xl font-bold text-content-100">디지털기획팀 지식 아카이브</h1>
      </div>
      <nav className="flex-1 px-4 py-2">
        <ul className="space-y-1">
          <li>
            <a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('home'); }} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium ${view === 'dashboard' ? 'bg-brand-light text-brand-primary' : 'text-content-200 hover:bg-base-200'}`}>
              <HomeIcon className="w-5 h-5" />
              <span>홈</span>
            </a>
          </li>
        </ul>
      </nav>
    </aside>
  );

  const Header = () => (
    <header className="bg-base-100 h-20 flex-shrink-0 border-b border-base-300 flex items-center justify-between px-8">
      <div className="flex-1">
        <h2 className="text-2xl font-bold text-content-100">김지식님, 안녕하세요!</h2>
        <p className="text-content-200">오늘 팀에 공유할 새로운 지식이 있나요?</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="relative w-full max-w-xs">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-content-200" />
          <input type="text" placeholder="지식 검색..." className="w-full h-11 pl-10 pr-4 bg-base-200 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary"/>
        </div>
        <button className="px-4 py-2.5 bg-brand-primary text-white rounded-lg font-semibold text-sm hover:bg-brand-primary/90 transition-colors" onClick={() => setView('editor')}>
          지식 추가하기
        </button>
        <button className="relative p-2 text-content-200 hover:text-content-100">
          <BellIcon className="w-6 h-6" />
        </button>
        <button className="w-10 h-10 rounded-full bg-orange-200 border-2 border-orange-300">
          {/* User Avatar */}
        </button>
      </div>
    </header>
  );

  const PlaceholderContent = ({ page }: { page: string }) => (
    <div className="flex items-center justify-center h-full">
        <div className="text-center">
            <h2 className="text-2xl font-bold text-content-100">{page}</h2>
            <p className="text-content-200 mt-2">이 페이지는 현재 준비 중입니다.</p>
        </div>
    </div>
  );

  const DashboardView = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
            <LatestUpdatesCard updates={updates} />
            <RecentActivityCard activities={activities} />
        </div>
        {/* Right Column */}
        <div className="space-y-6">
            <FileUploadCard onUploadSuccess={handleKnowledgeAdded} />
            <AskWidgetCard knowledgeBase={knowledgeBase} />
        </div>
    </div>
  );
  
  const renderContent = () => {
      switch (view) {
          case 'dashboard':
              return <DashboardView />;
          case 'editor':
              return <ArticleEditor
                  onSave={(articleData) => handleSaveArticle({ title: articleData.title, content: articleData.content })}
                  onCancel={() => setView('dashboard')}
                  topicId="unused" // This prop can be removed if not needed elsewhere
              />;
          case 'placeholder':
              return <PlaceholderContent page={placeholderPage} />;
          default:
              return <DashboardView />;
      }
  };

  return (
    <div className="flex h-screen bg-base-200 text-content-100 font-sans">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 relative">
        <Header />
        <div className="flex-1 overflow-y-auto">
          {renderContent()}
        </div>
        {showSuccessBanner && (
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-green-500/90 text-white px-6 py-3 rounded-lg flex items-center gap-3 shadow-lg animate-pulse-fast">
                 <CheckCircleIcon className="w-6 h-6" />
                 <span className="font-semibold">지식 추가 완료!</span>
             </div>
        )}
      </main>
    </div>
  );
};


// Individual Card Components
const LatestUpdatesCard: React.FC<{ updates: UpdateItem[] }> = ({ updates }) => (
    <div className="bg-base-100 p-6 rounded-xl shadow-sm min-h-[256px] flex flex-col">
        <h3 className="text-lg font-bold mb-4 flex-shrink-0">최신 업데이트</h3>
        {updates.length > 0 ? (
            <div className="space-y-4">
                {updates.map(item => (
                    <div key={item.id} className="flex items-center gap-4">
                        <div className={`w-16 h-12 rounded-lg ${item.bgColor}`}></div>
                        <div>
                            <p className="font-semibold text-content-100">{item.title}</p>
                            <p className="text-sm text-content-200">{item.author} • {item.time}</p>
                        </div>
                    </div>
                ))}
            </div>
        ) : (
            <div className="flex-1 flex items-center justify-center text-center text-content-200">
                <p>파일을 업로드하여 팀과 지식을 공유해보세요.</p>
            </div>
        )}
    </div>
);

const RecentActivityCard: React.FC<{ activities: ActivityItem[] }> = ({ activities }) => {
    const renderIcon = (type: ActivityItem['type']) => {
        switch (type) {
            case 'viewed': return <EyeIcon className="w-5 h-5 text-content-200" />;
            case 'edited': return <PencilIcon className="w-5 h-5 text-content-200" />;
            case 'uploaded': return <DocumentPlusIcon className="w-5 h-5 text-content-200" />;
            default: return null;
        }
    };
    return (
        <div className="bg-base-100 p-6 rounded-xl shadow-sm min-h-[450px] flex flex-col">
            <h3 className="text-lg font-bold mb-4 flex-shrink-0">나의 최근 활동</h3>
            {activities.length > 0 ? (
                <ul className="space-y-4">
                    {activities.map(item => (
                        <li key={item.id} className="flex items-center gap-4 pb-4 border-b border-base-200 last:border-b-0">
                            <div className="w-8 h-8 flex items-center justify-center">{renderIcon(item.type)}</div>
                            <div>
                                <p className="text-content-100">{item.title}</p>
                                <p className="text-sm text-content-200">{item.time}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="flex-1 flex items-center justify-center text-center text-content-200">
                     <p>문서를 업로드하면 여기에 활동이 표시됩니다.</p>
                </div>
            )}
        </div>
    );
};

const FileUploadCard: React.FC<{ onUploadSuccess: (title: string, content: string) => void }> = ({ onUploadSuccess }) => {
    type Status = 'idle' | 'reading' | 'analyzing' | 'success' | 'error';
    const [status, setStatus] = useState<Status>('idle');
    const [message, setMessage] = useState('여기에 파일을 드래그 앤 드롭하세요');
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (status === 'success') {
            const timer = setTimeout(() => {
                setStatus('idle');
                setMessage('여기에 파일을 드래그 앤 드롭하세요');
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [status]);
    
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            await processFile(file);
        }
        // Reset file input to allow uploading the same file again
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const processFile = async (file: File) => {
        setStatus('reading');
        setMessage(`'${file.name}' 파일 읽는 중...`);
        
        try {
            let textContent = '';
            if (file.type === 'text/plain') {
                textContent = await file.text();
            } else if (file.type === 'application/pdf') {
                const arrayBuffer = await file.arrayBuffer();
                const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
                const numPages = pdf.numPages;
                for (let i = 1; i <= numPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContentData = await page.getTextContent();
                    textContent += textContentData.items.map((item: any) => item.str).join(' ');
                }
            } else {
                throw new Error('지원되지 않는 파일 형식입니다.');
            }

            setStatus('analyzing');
            setMessage(`'${file.name}' 파일 분석 중...`);
            
            const processedContent = await processAndStoreDocument(textContent, file.name);

            onUploadSuccess(file.name, processedContent);

            setStatus('success');
        } catch (error: any) {
            setStatus('error');
            setMessage(error.message || '파일 처리 중 오류가 발생했습니다.');
        }
    };

    return (
        <div className="bg-base-100 p-6 rounded-xl shadow-sm h-[256px] flex flex-col">
            <h3 className="text-lg font-bold mb-4 flex-shrink-0">파일 업로드</h3>
            <div className="border-2 border-dashed border-base-300 rounded-lg p-6 text-center flex-1 flex flex-col justify-center">
                {status === 'idle' && (
                    <>
                        <UploadCloudIcon className="w-12 h-12 mx-auto text-content-200" />
                        <p className="mt-2 text-content-200">{message}</p>
                        <p className="text-sm text-content-200 mt-1">또는</p>
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".txt,.pdf" className="hidden" />
                        <button onClick={() => fileInputRef.current?.click()} className="mt-2 px-4 py-2 bg-brand-primary text-white rounded-md text-sm">파일 선택</button>
                    </>
                )}
                {(status === 'reading' || status === 'analyzing') && <LoadingSpinner text={message} />}
                {status === 'success' && (
                    <div className="flex flex-col items-center justify-center text-green-600">
                        <CheckCircleIcon className="w-12 h-12 mx-auto" />
                        <p className="mt-2 font-semibold">지식 추가 완료!</p>
                    </div>
                )}
                {status === 'error' && (
                    <div className="text-red-500">
                        <p>{message}</p>
                        <button onClick={() => setStatus('idle')} className="mt-2 px-4 py-2 bg-base-200 text-content-100 rounded-md text-sm">다시 시도</button>
                    </div>
                )}
            </div>
        </div>
    );
};

const AskWidgetCard: React.FC<{ knowledgeBase: string }> = ({ knowledgeBase }) => {
    const [messages, setMessages] = useState<{ type: 'ai' | 'user'; text: string }[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!knowledgeBase) {
            setMessages([{ type: 'ai', text: '안녕하세요! 팀의 지식을 공유하려면 먼저 문서를 업로드해주세요.' }]);
        } else if (messages.length === 0 || (messages.length === 1 && messages[0].text.includes('문서를 업로드'))) {
             setMessages([{ type: 'ai', text: '안녕하세요! 업로드된 문서에 대해 무엇이든 물어보세요.' }]);
        }
    }, [knowledgeBase]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;
        const userMessage = { type: 'user' as const, text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        const aiResponse = await askQuestion(input, knowledgeBase);
        const aiMessage = { type: 'ai' as const, text: aiResponse };
        setMessages(prev => [...prev, aiMessage]);
        setIsLoading(false);
    };

    return (
        <div className="bg-base-100 p-6 rounded-xl shadow-sm flex flex-col h-[450px]">
            <h3 className="text-lg font-bold mb-4">물어보기</h3>
            <div className="flex-1 overflow-y-auto pr-2 space-y-4 text-sm">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`p-3 rounded-lg max-w-xs ${msg.type === 'user' ? 'bg-brand-primary text-white' : 'bg-base-200'}`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="p-3 rounded-lg bg-base-200">
                           <div className="w-4 h-4 border-2 border-content-200 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <div className="mt-4 relative">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder={knowledgeBase ? "궁금한 점을 물어보세요..." : "파일을 먼저 업로드해주세요."}
                    className="w-full h-11 pl-4 pr-12 bg-base-200 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    disabled={!knowledgeBase || isLoading}
                />
                <button onClick={handleSend} disabled={!input.trim() || isLoading || !knowledgeBase} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-brand-primary rounded-full text-white flex items-center justify-center disabled:bg-gray-400">
                    <ArrowUpIcon className="w-5 h-5 -rotate-180" />
                </button>
            </div>
        </div>
    );
};

export default App;