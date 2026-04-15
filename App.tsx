
import React, { useState, useEffect, useRef } from 'react';
import { 
  Heart, 
  RefreshCw, 
  ChevronRight, 
  Trash2,
  Sparkles,
  ArrowLeft,
  Layers,
  GraduationCap,
  ChevronDown,
  Edit3,
  Home,
  FileDown,
  Image as ImageIcon,
  Lightbulb,
  Cpu,
  Settings,
  AlertCircle,
  X
} from 'lucide-react';
import { CATEGORIES, MAX_CATEGORIES, GRADE_LEVELS } from './constants';
import { AppStep, Keyword, InventionIdea, GradeLevel } from './types';
import { geminiService } from './geminiService';

declare var html2pdf: any;

const App: React.FC = () => {
  const [step, setStep] = useState<Exclude<AppStep, 'SAVED'>>('CATEGORY');
  const [lastStep, setLastStep] = useState<Exclude<AppStep, 'SAVED'>>('CATEGORY');
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel | ''>(() => {
    return (localStorage.getItem('inventor-spark-grade') as GradeLevel) || '';
  });
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [customTopic, setCustomTopic] = useState('');
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [selectedKeyword, setSelectedKeyword] = useState<string | null>(null);
  const [ideas, setIdeas] = useState<InventionIdea[]>([]);
  const [activeIdea, setActiveIdea] = useState<InventionIdea | null>(null);
  const [savedIdeas, setSavedIdeas] = useState<InventionIdea[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [isSavedSheetOpen, setIsSavedSheetOpen] = useState(false);
  
  const pdfRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('inventor-spark-saved');
    if (saved) setSavedIdeas(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('inventor-spark-saved', JSON.stringify(savedIdeas));
  }, [savedIdeas]);

  useEffect(() => {
    if (selectedGrade) {
      localStorage.setItem('inventor-spark-grade', selectedGrade);
    }
  }, [selectedGrade]);

  const toggleCategory = (id: string) => {
    setSelectedCategoryIds(prev => {
      if (prev.includes(id)) return prev.filter(c => c !== id);
      if (prev.length < MAX_CATEGORIES) return [...prev, id];
      return prev;
    });
  };

  const handleGenerateKeywords = async () => {
    if ((selectedCategoryIds.length === 0 && !customTopic.trim()) || !selectedGrade) return;
    setIsLoading(true);
    try {
      const selectedNames = CATEGORIES
        .filter(c => selectedCategoryIds.includes(c.id))
        .map(c => c.name);
      const generated = await geminiService.generateKeywords(selectedNames, selectedGrade as GradeLevel, customTopic.trim());
      setKeywords(generated);
      setStep('KEYWORDS');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      alert("키워드를 불러오는 데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFetchIdeas = async (keyword: string) => {
    if (selectedKeyword === keyword) {
      setSelectedKeyword(null);
      return;
    }
    setSelectedKeyword(keyword);
    setIsLoading(true);
    try {
      const fetchedIdeas = await geminiService.generateInventionIdeas(keyword, selectedGrade as GradeLevel);
      setIdeas(fetchedIdeas);
    } catch (error) {
      alert("아이디어를 불러오는 데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectIdea = async (idea: InventionIdea) => {
    setLastStep(step);
    setActiveIdea(idea);
    setStep('IDEA_DETAIL');
    setIsSavedSheetOpen(false); // 바텀시트에서 선택 시 시트 닫기
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    if (!idea.imageUrl) {
      setIsImageLoading(true);
      const imageUrl = await geminiService.generateInventionImage(idea);
      if (imageUrl) {
        setActiveIdea(prev => prev ? { ...prev, imageUrl } : null);
        setIdeas(prev => prev.map(i => i.id === idea.id ? { ...i, imageUrl } : i));
      }
      setIsImageLoading(false);
    }
  };

  const toggleSaveIdea = (idea: InventionIdea) => {
    setSavedIdeas(prev => {
      const exists = prev.find(i => i.id === idea.id);
      if (exists) return prev.filter(i => i.id !== idea.id);
      return [idea, ...prev];
    });
  };

  const resetAll = () => {
    setStep('CATEGORY');
    setLastStep('CATEGORY');
    setSelectedCategoryIds([]);
    setCustomTopic('');
    setKeywords([]);
    setSelectedKeyword(null);
    setIdeas([]);
    setActiveIdea(null);
    setIsSavedSheetOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    if (step === 'IDEA_DETAIL') {
      setStep(lastStep);
    } else if (step === 'KEYWORDS') {
      setStep('CATEGORY');
    } else {
      resetAll();
    }
  };

  const handleDownloadPDF = () => {
    if (!pdfRef.current || !activeIdea) return;

    const element = pdfRef.current;
    const opt = {
      margin:       [15, 15, 15, 15],
      filename:     `발명기획서_${activeIdea.title}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, logging: false, letterRendering: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak:    { mode: ['css', 'legacy'] }
    };

    html2pdf().set(opt).from(element).save();
  };

  const ProgressHeader = () => {
    const steps: Array<Exclude<AppStep, 'SAVED'>> = ['CATEGORY', 'KEYWORDS'];
    const currentIndex = steps.indexOf(step === 'IDEA_DETAIL' ? 'KEYWORDS' : step);
    
    return (
      <div className="px-6 py-2 flex items-center justify-between gap-1.5 print:hidden">
        {[0, 1].map((i) => (
          <div 
            key={i} 
            className={`h-1 flex-1 rounded-full transition-all duration-700 ${
              i <= currentIndex ? 'gradient-bg' : 'bg-gray-100'
            }`}
          />
        ))}
      </div>
    );
  };

  const isButtonDisabled = !selectedGrade || (selectedCategoryIds.length === 0 && !customTopic.trim());

  return (
    <div className="min-h-screen flex flex-col max-w-lg mx-auto bg-white relative shadow-2xl transition-colors duration-300 border-x border-gray-50 print:max-w-none print:shadow-none print:border-none print:bg-white overflow-hidden">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-gray-100/50 print:hidden">
        <div className="flex items-center justify-between px-6 h-24 sm:h-36">
          {/* Left: Saved Ideas BottomSheet Toggle */}
          <button 
            onClick={() => setIsSavedSheetOpen(true)}
            className={`p-3 rounded-2xl transition-all duration-300 active:scale-95 bg-gray-50/80 text-gray-500 hover:bg-gray-100 shadow-sm relative`}
          >
            <Heart size={24} fill={savedIdeas.length > 0 ? '#ef4444' : 'none'} className={savedIdeas.length > 0 ? 'text-red-500' : ''} />
            {savedIdeas.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white text-[11px] flex items-center justify-center rounded-full font-bold shadow-md">
                {savedIdeas.length}
              </span>
            )}
          </button>

          {/* Center: Logo & Subtitle */}
          <div 
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer group flex flex-col items-center justify-center" 
            onClick={resetAll}
          >
            <div className="relative p-2 transition-all duration-300 transform group-hover:scale-105 flex flex-col items-center">
              <img 
                src="input_file_0.png" 
                alt="STEAMedu Logo" 
                className="h-12 sm:h-16 w-auto object-contain drop-shadow-lg"
                onError={(e) => {
                  (e.target as any).style.display = 'none';
                  const parent = (e.target as any).parentElement;
                  if(parent && !parent.querySelector('.fallback-logo')) {
                    const span = document.createElement('span');
                    span.className = 'fallback-logo font-black text-2xl gradient-text tracking-tighter mb-0';
                    span.innerText = 'STEAMedu';
                    parent.prepend(span);
                  }
                }}
              />
              <span className="text-[13px] sm:text-[15px] font-extrabold text-gray-900 tracking-tighter mt-0.5 whitespace-nowrap">레고에듀케이션 청라센터</span>
            </div>
          </div>
          
          {/* Right: Back/Home Button */}
          <div className="flex items-center gap-2">
            <button 
              onClick={handleBack}
              className="p-3 rounded-2xl bg-gray-50/80 text-gray-500 hover:bg-gray-100 transition-all active:scale-95 shadow-sm"
            >
              {step === 'CATEGORY' ? <Home size={24} /> : <ArrowLeft size={24} />}
            </button>
          </div>
        </div>
        <ProgressHeader />
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 pb-32 print:p-0">
        {step === 'CATEGORY' && (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="space-y-3">
              <h2 className="text-[20px] font-extrabold text-gray-900 leading-[1.2] tracking-tight">
                어떤 세상을<br/><span className="gradient-text">발명</span>해볼까요?
              </h2>
              <p className="text-gray-500 font-medium text-sm">
                학년과 관심사를 선택하면 멋진 아이디어를 추천해 드려요.
              </p>
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-2 text-[13px] font-bold text-gray-400 uppercase tracking-wider ml-1">
                <GraduationCap size={16} className="text-indigo-400" />
                나의 학년
              </label>
              <div className="relative group">
                <select
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(e.target.value as GradeLevel)}
                  className="w-full appearance-none bg-gray-50/50 border-2 border-transparent rounded-3xl px-6 py-4 font-bold text-gray-800 shadow-sm hover:bg-white hover:border-indigo-100 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none transition-all cursor-pointer"
                >
                  <option value="" disabled>학년을 선택해주세요</option>
                  {GRADE_LEVELS.map(g => (
                    <option key={g.value} value={g.value}>{g.label}</option>
                  ))}
                </select>
                <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 group-hover:text-indigo-500 transition-colors">
                  <ChevronDown size={20} />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-2 text-[13px] font-bold text-gray-400 uppercase tracking-wider ml-1">
                <Layers size={16} className="text-indigo-400" />
                관심 카테고리 (최대 3개)
              </label>
              <div className="grid grid-cols-3 gap-3">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => toggleCategory(cat.id)}
                    className={`p-4 rounded-[2rem] border-2 text-left transition-all duration-300 transform active:scale-95 flex flex-col items-center justify-center text-center gap-2 ${
                      selectedCategoryIds.includes(cat.id)
                        ? 'border-indigo-500 bg-indigo-50/50 shadow-inner'
                        : 'border-gray-50 bg-white shadow-sm hover:border-indigo-100'
                    }`}
                  >
                    <span className="text-3xl filter drop-shadow-sm">{cat.icon}</span>
                    <span className={`font-bold block text-[11px] leading-tight ${selectedCategoryIds.includes(cat.id) ? 'text-indigo-700' : 'text-gray-800'}`}>
                      {cat.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-2 text-[13px] font-bold text-gray-400 uppercase tracking-wider ml-1">
                <Edit3 size={16} className="text-indigo-400" />
                직접 키워드 입력 (선택)
              </label>
              <input 
                type="text"
                placeholder="예: 휠체어 전용 우산, 친환경 연필 등"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                className="w-full bg-gray-50/50 border-2 border-transparent rounded-3xl px-6 py-4 font-bold text-gray-800 shadow-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none transition-all placeholder:text-gray-300"
              />
            </div>

            <div className="space-y-4 pt-4">
              {isButtonDisabled && !isLoading && (
                <div className="flex flex-col items-center gap-1.5 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  {!selectedGrade && (
                    <div className="flex items-center gap-1.5 text-amber-500 font-bold text-[13px] bg-amber-50 px-4 py-1.5 rounded-full border border-amber-100">
                      <AlertCircle size={14} /> 학년을 선택하세요.
                    </div>
                  )}
                  {selectedGrade && selectedCategoryIds.length === 0 && !customTopic.trim() && (
                    <div className="flex items-center gap-1.5 text-amber-500 font-bold text-[13px] bg-amber-50 px-4 py-1.5 rounded-full border border-amber-100">
                      <AlertCircle size={14} /> 관심 카테고리를 선택하세요.
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={handleGenerateKeywords}
                disabled={isLoading || isButtonDisabled}
                className="w-full gradient-bg text-white py-5 rounded-3xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all active:scale-[0.98] disabled:opacity-30 disabled:grayscale-[0.5] flex items-center justify-center gap-3"
              >
                {isLoading ? <RefreshCw size={24} className="animate-spin" /> : <><Sparkles size={22} />발명 키워드 만들기</>}
              </button>
            </div>
          </div>
        )}

        {step === 'KEYWORDS' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-gray-900 leading-tight">추천 <span className="gradient-text">발명 키워드</span></h2>
              <p className="text-gray-500 font-medium text-sm">키워드를 클릭해 구체적인 아이디어를 확인해보세요.</p>
            </div>

            <div className="space-y-4">
              {keywords.map((kw, idx) => (
                <div key={idx} className="space-y-3">
                  <button
                    onClick={() => handleFetchIdeas(kw.name)}
                    className={`w-full p-6 rounded-[2.5rem] border-2 text-left transition-all duration-300 transform active:scale-[0.99] ${
                      selectedKeyword === kw.name ? 'border-indigo-500 bg-indigo-50 shadow-md' : 'border-gray-50 bg-white hover:border-indigo-200 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-indigo-600 font-black text-xl tracking-tight">{kw.name}</span>
                      <div className={`p-1.5 rounded-full transition-all ${selectedKeyword === kw.name ? 'bg-indigo-500 text-white rotate-90' : 'bg-gray-50 text-indigo-300'}`}><ChevronRight size={18} /></div>
                    </div>
                    <p className="text-gray-600 text-[14px] font-medium leading-relaxed">{kw.description}</p>
                  </button>

                  {selectedKeyword === kw.name && (
                    <div className="pl-4 space-y-4 animate-in slide-in-from-top-4 duration-500">
                      {isLoading ? (
                        <div className="py-12 flex flex-col items-center justify-center gap-4 text-indigo-300">
                          <RefreshCw size={36} className="animate-spin" />
                          <p className="font-bold text-sm animate-pulse">창의적인 아이디어를 구상하고 있어요...</p>
                        </div>
                      ) : (
                        ideas.map((idea) => (
                          <div 
                            key={idea.id}
                            onClick={() => handleSelectIdea(idea)}
                            className="bg-white rounded-[2.5rem] p-7 shadow-xl border border-indigo-100 space-y-5 relative overflow-hidden group cursor-pointer hover:border-indigo-300 transition-colors"
                          >
                            <div className="flex justify-between items-start gap-4">
                              <h3 className="font-black text-gray-900 text-[19px] leading-[1.3] flex-1">{idea.title}</h3>
                              <button onClick={(e) => { e.stopPropagation(); toggleSaveIdea(idea); }} className={`p-3 rounded-2xl transition-all active:scale-90 shadow-sm ${savedIdeas.some(i => i.id === idea.id) ? 'text-red-500 bg-red-50' : 'text-gray-300 bg-gray-50 hover:text-red-400'}`}>
                                <Heart size={20} fill={savedIdeas.some(i => i.id === idea.id) ? 'currentColor' : 'none'} />
                              </button>
                            </div>
                            <div className="space-y-4">
                              <div className="space-y-1.5">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-indigo-50 text-[10px] font-black text-indigo-400 uppercase tracking-widest">Core Concept</span>
                                <p className="text-gray-600 text-sm leading-relaxed truncate">{idea.concept}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 text-indigo-500 font-bold text-[12px] pt-2">
                              상세보기 및 AI 이미지 생성 <ChevronRight size={14} />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 'IDEA_DETAIL' && activeIdea && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500 print:space-y-0 print:p-0">
            <div className="flex items-center justify-end print:hidden">
              <button 
                onClick={handleDownloadPDF}
                className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2.5 rounded-2xl font-bold text-sm hover:bg-indigo-100 transition-all active:scale-95"
              >
                <FileDown size={18} />
                PDF 다운로드
              </button>
            </div>

            <div ref={pdfRef} className="print:block">
              <div className="bg-white rounded-[3rem] p-8 shadow-2xl border border-indigo-50 space-y-8 relative overflow-hidden print:shadow-none print:border-none print:p-8 print:rounded-none">
                <div className="hidden print:flex items-center justify-between border-b-2 border-indigo-500 pb-4 mb-8">
                  <div>
                    <h1 className="text-4xl font-black text-gray-900">발명 기획 보고서</h1>
                    <p className="text-gray-500 font-bold mt-1">STEAMedu AI 발명 도우미</p>
                  </div>
                  <img src="input_file_0.png" alt="Logo" className="h-12 w-auto" />
                </div>

                <div className="space-y-2">
                  <span className="inline-block px-4 py-1.5 bg-indigo-100 text-indigo-600 rounded-full text-[12px] font-black tracking-wider uppercase mb-2">Idea Details</span>
                  <h2 className="text-3xl font-black text-gray-900 leading-tight print:text-5xl">{activeIdea.title}</h2>
                </div>

                <div className="grid gap-10 print:gap-14 print:mt-12">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-500">
                        <Lightbulb size={24} />
                      </div>
                      <span className="text-sm font-black text-gray-400 uppercase tracking-widest">핵심 컨셉 및 목적</span>
                    </div>
                    <p className="text-gray-700 text-lg leading-relaxed pl-12 border-l-2 border-indigo-50 print:text-2xl print:pl-10">{activeIdea.concept}</p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-500">
                        <Cpu size={24} />
                      </div>
                      <span className="text-sm font-black text-gray-400 uppercase tracking-widest">적용 과학 원리</span>
                    </div>
                    <div className="bg-amber-50/20 p-6 rounded-3xl border border-amber-100 border-dashed print:bg-transparent print:border-solid print:border-amber-200">
                       <p className="text-gray-900 text-xl font-bold leading-relaxed print:text-3xl">{activeIdea.principles}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-2xl bg-green-50 flex items-center justify-center text-green-500">
                        <Settings size={24} />
                      </div>
                      <span className="text-sm font-black text-gray-400 uppercase tracking-widest">시스템 메커니즘</span>
                    </div>
                    <p className="text-gray-700 text-lg leading-relaxed pl-12 border-l-2 border-green-50 print:text-2xl print:pl-10">{activeIdea.mechanism}</p>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-8 border-t border-gray-50 print:mt-16 print:pt-12 print:border-gray-200">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-gray-50 rounded-2xl print:bg-transparent print:p-0">
                      <GraduationCap size={24} className="text-indigo-400" />
                    </div>
                    <div>
                      <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Target Grade</p>
                      <p className="font-bold text-gray-700 text-lg leading-none">{GRADE_LEVELS.find(g => g.value === selectedGrade)?.label}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="html2pdf__page-break"></div>

              <div className="bg-white rounded-[3rem] p-8 shadow-2xl border border-indigo-50 mt-8 space-y-8 print:mt-0 print:shadow-none print:border-none print:p-8 print:rounded-none">
                <div className="hidden print:flex items-center justify-between border-b-2 border-indigo-500 pb-4 mb-8">
                  <div>
                    <h1 className="text-4xl font-black text-gray-900">발명 시각화 이미지</h1>
                    <p className="text-gray-500 font-bold mt-1">{activeIdea.title}</p>
                  </div>
                  <img src="input_file_0.png" alt="Logo" className="h-12 w-auto" />
                </div>

                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ImageIcon size={24} className="text-indigo-400" />
                      <span className="text-sm font-black text-gray-400 uppercase tracking-widest">Nano Banana AI Concept Art</span>
                    </div>
                    {isImageLoading && <RefreshCw size={20} className="animate-spin text-indigo-300 print:hidden" />}
                  </div>
                  
                  <div className="relative aspect-square w-full rounded-[3rem] overflow-hidden bg-gray-50 border-2 border-dashed border-gray-100 flex items-center justify-center group print:rounded-[3rem] print:border-solid print:border-gray-200">
                    {isImageLoading ? (
                      <div className="flex flex-col items-center gap-4 text-indigo-300">
                        <div className="w-16 h-16 rounded-full border-4 border-indigo-100 border-t-indigo-500 animate-spin" />
                        <p className="font-bold text-sm">이미지를 생성하는 중...</p>
                      </div>
                    ) : activeIdea.imageUrl ? (
                      <img src={activeIdea.imageUrl} alt={activeIdea.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center gap-3 text-gray-300 p-10 text-center">
                        <ImageIcon size={64} className="stroke-[1px]" />
                        <p className="font-bold text-lg">이미지 생성 준비 중...</p>
                      </div>
                    )}
                  </div>

                  <div className="p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100 print:mt-10">
                    <p className="text-indigo-600 font-bold text-sm leading-relaxed italic">
                      "본 이미지는 발명품의 개념을 시각화하기 위해 생성된 AI 이미지입니다. 실제 제작 시 형태는 달라질 수 있습니다."
                    </p>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-8 border-t border-gray-50 print:mt-16 print:pt-12 print:border-gray-200">
                  <button 
                    onClick={() => toggleSaveIdea(activeIdea)} 
                    className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all print:hidden ${savedIdeas.some(i => i.id === activeIdea.id) ? 'bg-red-50 text-red-500' : 'bg-gray-50 text-gray-400 hover:bg-red-50 hover:text-red-400'}`}
                  >
                    <Heart size={20} fill={savedIdeas.some(i => i.id === activeIdea.id) ? 'currentColor' : 'none'} />
                    {savedIdeas.some(i => i.id === activeIdea.id) ? '저장됨' : '찜하기'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* BottomSheet: Saved Ideas */}
      {isSavedSheetOpen && (
        <div className="fixed inset-0 z-[100] print:hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300"
            onClick={() => setIsSavedSheetOpen(false)}
          />
          {/* Sheet */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg bg-white rounded-t-[2.5rem] shadow-2xl animate-in slide-in-from-bottom-full duration-500 flex flex-col max-h-[85vh]">
            <div className="p-4 flex flex-col items-center">
              <div className="w-12 h-1.5 bg-gray-200 rounded-full mb-6" />
              <div className="w-full px-6 flex items-center justify-between mb-2">
                <h2 className="text-2xl font-extrabold text-gray-900">나의 <span className="text-red-500">발명 저장소</span></h2>
                <button 
                  onClick={() => setIsSavedSheetOpen(false)}
                  className="p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <p className="w-full px-6 text-gray-500 font-medium text-sm mb-6">찜해둔 아이디어들을 모아보세요.</p>
            </div>

            <div className="flex-1 overflow-y-auto px-6 pb-12">
              {savedIdeas.length === 0 ? (
                <div className="py-20 flex flex-col items-center justify-center text-center space-y-5 text-gray-300">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center shadow-inner"><Heart size={32} className="stroke-[1.5px]" /></div>
                  <div className="space-y-1">
                    <p className="font-bold text-gray-400">저장된 아이디어가 없어요</p>
                    <p className="text-xs">마음에 드는 아이디어를 하트로 찜해보세요!</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {savedIdeas.map((idea) => (
                    <div 
                      key={idea.id}
                      onClick={() => handleSelectIdea(idea)}
                      className="bg-white rounded-[2rem] p-6 shadow-md border border-red-50 space-y-4 relative overflow-hidden cursor-pointer hover:border-red-200 transition-colors group"
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1">
                          <span className="inline-block px-3 py-0.5 bg-indigo-50 text-indigo-500 rounded-full text-[10px] font-black mb-1">{idea.keyword}</span>
                          <h3 className="font-black text-gray-900 text-lg leading-tight">{idea.title}</h3>
                        </div>
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleSaveIdea(idea); }} 
                          className="p-2.5 text-red-400 bg-red-50/50 rounded-xl hover:bg-red-100 hover:text-red-500 transition-all active:scale-90"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
