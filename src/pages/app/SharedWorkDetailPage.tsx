import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ThumbsUp,
  Bookmark,
  BookmarkCheck,
  Send,
  HelpCircle,
  Share2,
  Check,
  Sparkles,
  Camera,
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  Globe,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/common/Button';

export const SharedWorkDetailPage: React.FC = () => {
  const { workId } = useParams<{ workId: string }>();
  const { studyWorks, voteHelpful, toggleSaveWork, addComment } = useApp();

  const work = studyWorks.find((w) => w.id === workId);
  const [commentInput, setCommentInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const workImages = work?.images || [];

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft' && workImages.length > 1) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + workImages.length) % workImages.length
        );
      }
      if (e.key === 'ArrowRight' && workImages.length > 1) {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % workImages.length));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, workImages.length]);

  if (!work) {
    return (
      <div className="py-20 text-center space-y-4">
        <p className="text-base text-slate-500">ไม่พบผลงานที่ระบุ</p>
        <Link to="/app/study-space">
          <Button variant="outline">กลับไปหน้า Study Space</Button>
        </Link>
      </div>
    );
  }

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    addComment(work.id, commentInput.trim());
    setCommentInput('');
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const hasImages = workImages.length > 0;
  const hasHandwriting = Boolean(work.notesHandwriting && work.notesHandwriting.trim());

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Back button */}
      <div>
        <Link
          to="/app/study-space"
          className="inline-flex items-center gap-1.5 text-xs md:text-sm font-medium text-slate-500 hover:text-brand-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับไปหน้า Study Space</span>
        </Link>
      </div>

      {/* Main Work Article */}
      <article className="bg-white border border-[#E3DCCB] rounded-2xl overflow-hidden shadow-sm">
        {/* Header Bar */}
        <div className="p-6 md:p-8 border-b border-surface-divider">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200/50">
                {work.subject}
              </span>
              {work.visibility === 'group' ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                  <Users className="w-3.5 h-3.5" />
                  <span>เฉพาะกลุ่ม: {work.groupName || 'เพื่อนในกลุ่ม'}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-600">
                  <Globe className="w-3.5 h-3.5" />
                  <span>สาธารณะ</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleShare}
                className="flex items-center gap-1 px-3 py-1.5 text-xs text-slate-600 hover:text-brand-600 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors"
                title="คัดลอกลิงก์"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'คัดลอกแล้ว' : 'แชร์'}</span>
              </button>

              <button
                onClick={() => toggleSaveWork(work.id)}
                className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-xl transition-colors ${
                  work.isSaved
                    ? 'bg-amber-50 text-amber-700 border border-amber-200/60'
                    : 'bg-slate-50 text-slate-600 hover:text-brand-600'
                }`}
              >
                {work.isSaved ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5 fill-amber-600" />
                    <span>บันทึกแล้ว</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>บันทึกเก็บไว้</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            {work.title}
          </h1>

          {/* Author row */}
          <div className="flex items-center gap-3 mt-4 text-xs md:text-sm text-slate-500">
            {work.authorAvatar ? (
              <img
                src={work.authorAvatar}
                alt={work.authorName}
                className="w-8 h-8 rounded-full object-cover border border-brand-200"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 font-semibold text-xs flex items-center justify-center">
                {work.authorName.slice(0, 1)}
              </div>
            )}
            <div>
              <span className="font-semibold text-slate-800">{work.authorName}</span>
              <span> · {work.authorGrade}</span>
            </div>
            <span className="ml-auto text-slate-400">
              เผยแพร่เมื่อ {new Date(work.createdAt).toLocaleDateString('th-TH')}
            </span>
          </div>
        </div>

        {/* Uploaded Photos Section */}
        {hasImages && (
          <div className="p-6 md:p-8 bg-slate-50/70 border-b border-surface-divider space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-brand-600" />
                <span>รูปถ่ายผลงาน ({workImages.length} รูป) — กดที่รูปเพื่อขยายดูชัดๆ</span>
              </div>
            </div>

            <div
              className={`grid gap-3 ${
                workImages.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
              }`}
            >
              {workImages.map((imgSrc, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="relative rounded-2xl overflow-hidden border border-[#E3DCCB] bg-white shadow-xs group text-left focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <img
                    src={imgSrc}
                    alt={`${work.title} รูปที่ ${idx + 1}`}
                    className={`w-full object-contain bg-slate-100/60 transition-transform duration-300 group-hover:scale-[1.01] ${
                      workImages.length === 1 ? 'max-h-[540px]' : 'h-64 object-cover'
                    }`}
                  />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/70 text-white text-xs font-medium opacity-90 group-hover:opacity-100">
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>ขยายดูรูป</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Full Handwritten Notebook Paper Section (when notes exist) */}
        {hasHandwriting && (
          <div className="p-6 md:p-8 bg-[#FBF7EE]">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>ตัวอย่างวิธีคิด / บันทึกลายมือและสูตร</span>
            </div>

            <div className="rounded-2xl notebook-paper p-6 md:p-8 text-2xl md:text-3xl text-blue-900 shadow-sm border border-[#DCE6F5]">
              <div className="whitespace-pre-line leading-loose">{work.notesHandwriting}</div>
            </div>
          </div>
        )}

        {/* Detailed Explanation */}
        <div className="p-6 md:p-8 space-y-4">
          <h3 className="text-base font-bold text-slate-900">คำอธิบายและแนวคิดจากผู้เขียน</h3>
          <p className="text-sm md:text-base text-slate-700 leading-relaxed whitespace-pre-line">
            {work.explanation}
          </p>

          {work.tags && work.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-4">
              {work.tags.map((tag, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Helpful Bar */}
        <div className="px-6 md:px-8 py-4 bg-slate-50 border-t border-surface-divider flex items-center justify-between">
          <div className="text-xs md:text-sm text-slate-600">
            วิธีคิดนี้ช่วยให้คุณเข้าใจการบ้านข้อนี้มากขึ้นหรือไม่?
          </div>
          <button
            onClick={() => voteHelpful(work.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs md:text-sm font-semibold transition-all ${
              work.userVotedHelpful
                ? 'bg-brand-600 text-white shadow-sm'
                : 'bg-white border border-surface-border text-slate-700 hover:border-brand-500 hover:text-brand-600'
            }`}
          >
            <ThumbsUp className={`w-4 h-4 ${work.userVotedHelpful ? 'fill-white' : ''}`} />
            <span>มีประโยชน์และช่วยได้ ({work.helpfulCount})</span>
          </button>
        </div>
      </article>

      {/* Ask the Author / Comments Section */}
      <section className="bg-white border border-surface-border rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-brand-600" />
          <h2 className="text-lg font-bold text-slate-900">
            ถามเจ้าของงานและสนทนา ({work.comments.length})
          </h2>
        </div>

        {/* Add Question / Comment Input */}
        <form onSubmit={handleCommentSubmit} className="flex gap-3">
          <input
            type="text"
            value={commentInput}
            onChange={(e) => setCommentInput(e.target.value)}
            placeholder={`ถามข้อสงสัยกับ ${work.authorName}...`}
            className="flex-1 h-11 px-4 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          />
          <Button type="submit" variant="primary" disabled={!commentInput.trim()}>
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">ส่งคำถาม</span>
          </Button>
        </form>

        {/* Comments Feed */}
        <div className="space-y-4 pt-2">
          {work.comments.length === 0 ? (
            <div className="py-6 text-center text-xs md:text-sm text-slate-400">
              ยังไม่มีคำถาม เป็นคนแรกที่ถามคำถามได้เลย!
            </div>
          ) : (
            work.comments.map((comment) => (
              <div
                key={comment.id}
                className="p-4 rounded-xl bg-slate-50 border border-surface-divider space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800">{comment.authorName}</span>
                    <span className="text-slate-400">({comment.authorGrade})</span>
                  </div>
                  <span className="text-slate-400">{comment.createdAt}</span>
                </div>
                <p className="text-xs md:text-sm text-slate-700 leading-relaxed">
                  {comment.content}
                </p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Fullscreen Image Lightbox */}
      {lightboxIndex !== null && workImages[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
            title="ปิด"
          >
            <X className="w-5 h-5" />
          </button>

          {workImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex - 1 + workImages.length) % workImages.length);
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
                title="รูปก่อนหน้า"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % workImages.length);
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
                title="รูปถัดไป"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            className="max-w-5xl max-h-[88vh] flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={workImages[lightboxIndex]}
              alt={`${work.title} รูปที่ ${lightboxIndex + 1}`}
              className="max-w-full max-h-[82vh] rounded-xl object-contain shadow-2xl"
            />
            {workImages.length > 1 && (
              <span className="px-3 py-1 rounded-full bg-white/15 text-white text-xs font-medium">
                รูปที่ {lightboxIndex + 1} จาก {workImages.length}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
