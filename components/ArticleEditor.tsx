import React, { useState, useCallback } from 'react';
import { Article } from '../types';
import { generateArticleDraft } from '../services/geminiService';
import { SparklesIcon, ArrowLeftIcon } from './Icons';
import LoadingSpinner from './LoadingSpinner';

interface ArticleEditorProps {
  article?: Article;
  topicId: string;
  onSave: (articleData: { id?: string; topicId: string; title: string; content: string }) => void;
  onCancel: () => void;
}

const ArticleEditor: React.FC<ArticleEditorProps> = ({ article, topicId, onSave, onCancel }) => {
  const [title, setTitle] = useState(article?.title || '');
  const [content, setContent] = useState(article?.content || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleSaveClick = () => {
    if (!title.trim() || !content.trim()) {
      alert('제목과 내용은 비워둘 수 없습니다.');
      return;
    }
    setIsSaving(true);
    onSave({
      id: article?.id,
      topicId,
      title,
      content,
    });
    // isSaving will be managed by parent re-render
  };

  const handleGenerateDraft = useCallback(async () => {
    if (!title.trim()) {
      alert('초안을 생성하기 전에 제목을 입력해주세요.');
      return;
    }
    setIsGenerating(true);
    const draft = await generateArticleDraft(title);
    setContent(prevContent => prevContent ? `${prevContent}\n\n${draft}` : draft);
    setIsGenerating(false);
  }, [title]);

  return (
    <div className="p-6 sm:p-8 lg:p-12 h-full flex flex-col">
      <div className="flex items-center mb-6">
        <button onClick={onCancel} className="p-2 rounded-full hover:bg-base-200 mr-4">
            <ArrowLeftIcon className="w-6 h-6" />
        </button>
        <h1 className="text-2xl font-bold">{article ? '문서 수정' : '새 문서 작성'}</h1>
      </div>

      <div className="mb-6">
        <label htmlFor="title" className="block text-sm font-medium text-content-200 mb-1">
          제목
        </label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="설명적인 제목을 입력하세요"
          className="w-full px-3 py-2 border border-base-300 rounded-md focus:ring-brand-secondary focus:border-brand-secondary"
        />
      </div>

      <div className="mb-6 flex-1 flex flex-col">
        <label htmlFor="content" className="block text-sm font-medium text-content-200 mb-1">
          내용
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="여기에 문서 내용을 작성하세요. 마크다운을 사용하여 서식을 지정할 수 있습니다."
          className="w-full px-3 py-2 border border-base-300 rounded-md flex-1 resize-none focus:ring-brand-secondary focus:border-brand-secondary"
        />
      </div>

      <div className="flex justify-between items-center">
        <button
            onClick={handleGenerateDraft}
            disabled={isGenerating || !title}
            className="flex items-center gap-2 px-4 py-2 bg-transparent border border-brand-secondary text-brand-secondary rounded-md text-sm hover:bg-brand-secondary/10 transition-colors disabled:opacity-50"
        >
            {isGenerating ? (
                <>
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                    <span>생성 중...</span>
                </>
            ) : (
                <>
                    <SparklesIcon className="w-4 h-4" />
                    <span>AI로 초안 생성</span>
                </>
            )}
        </button>
        <div className="flex gap-4">
            <button onClick={onCancel} className="px-4 py-2 bg-base-200 text-content-100 rounded-md text-sm hover:bg-base-300 transition-colors">
                취소
            </button>
            <button
                onClick={handleSaveClick}
                disabled={isSaving}
                className="px-4 py-2 bg-brand-primary text-white rounded-md text-sm hover:bg-brand-primary/90 transition-colors disabled:bg-gray-400 min-w-[80px]"
            >
                {isSaving ? <LoadingSpinner text=""/> : '저장'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default ArticleEditor;