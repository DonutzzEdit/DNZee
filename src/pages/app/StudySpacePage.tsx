import React, { useState, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Bookmark,
  BookmarkCheck,
  ThumbsUp,
  MessageCircle,
  Sparkles,
  Search,
  ImagePlus,
  Camera,
  X,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { SubjectCategory } from '../../types';
import { compressImageFile } from '../../utils/image';

const MAX_IMAGES = 5;

export const StudySpacePage: React.FC = () => {
  const { studyWorks, toggleSaveWork, voteHelpful, addStudyWork, userProfile } = useApp();

  const [selectedSubject, setSelectedSubject] = useState<string>('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Share work form state
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<SubjectCategory>('คณิตศาสตร์');
  const [summary, setSummary] = useState('');
  const [notesHandwriting, setNotesHandwriting] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [formError, setFormError] = useState('');
  const [explanation, setExplanation] = useState('');
  const [tagsStr, setTagsStr] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const subjects = ['ทั้งหมด', 'คณิตศาสตร์', 'วิทยาศาสตร์', 'ภาษาอังกฤษ', 'สังคมศึกษา', 'ภาษาไทย'];

  const filteredWorks = useMemo(() => {
    return studyWorks.filter((w) => {
      if (selectedSubject !== 'ทั้งหมด' && w.subject !== selectedSubject) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const mTitle = w.title.toLowerCase().includes(q);
        const mAuthor = w.authorName.toLowerCase().includes(q);
        const mSubject = w.subject.toLowerCase().includes(q);
        const mTags = w.tags.some((t) => t.toLowerCase().includes(q));
        if (!mTitle && !mAuthor && !mSubject && !mTags) return false;
      }
      return true;
    });
  }, [studyWorks, selectedSubject, searchQuery]);

  const processFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setFormError('');
    const remainingSlots = MAX_IMAGES - images.length;
    if (remainingSlots <= 0) {
      setFormError(`แนบรูปภาพได้สูงสุด ${MAX_IMAGES} รูปต่อโพสต์`);
      return;
    }

    const filesToProcess = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      setFormError(`เลือกได้เพิ่มอีก ${remainingSlots} รูป (สูงสุด ${MAX_IMAGES} รูปต่อโพสต์)`);
    }

    setIsUploadingImage(true);
    try {
      const compressed: string[] = [];
      for (const file of filesToProcess) {
        const dataUrl = await compressImageFile(file);
        compressed.push(dataUrl);
      }
      setImages((prev) => [...prev, ...compressed]);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'ไม่สามารถอัปโหลดรูปภาพได้');
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      void processFiles(e.target.files);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      void processFiles(e.dataTransfer.files);
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setFormError('');
  };

  const resetForm = () => {
    setTitle('');
    setSummary('');
    setNotesHandwriting('');
    setImages([]);
    setExplanation('');
    setTagsStr('');
    setFormError('');
  };

  const handleShareSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim() || !explanation.trim()) {
      setFormError('กรุณากรอกหัวข้องานและคำอธิบายวิธีคิด');
      return;
    }

    if (images.length === 0 && !notesHandwriting.trim()) {
      setFormError('กรุณาแนบรูปถ่ายงานอย่างน้อย 1 รูป หรือพิมพ์โน้ต/สูตรอย่างใดอย่างหนึ่ง');
      return;
    }

    addStudyWork({
      title: title.trim(),
      authorName: userProfile.name || userProfile.nickname || 'นักเรียน',
      authorGrade: userProfile.grade || 'นักเรียน',
      subject,
      summary: summary.trim() || title.trim(),
      notesHandwriting: notesHandwriting.trim(),
      images: images.length > 0 ? images : undefined,
      explanation: explanation.trim(),
      tags: tagsStr
        ? tagsStr
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : [subject, images.length > 0 ? 'รูปถ่ายงาน' : 'ตัวอย่างงาน'],
    });

    resetForm();
    setIsShareModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Hero Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            เรียนรู้จากวิธีคิดของเพื่อน
          </h1>
          <p className="text-sm md:text-base text-slate-600 mt-1.5">
            ดูตัวอย่างงานเพื่อเข้าใจวิธีคิด แชร์ได้ทั้งรูปถ่ายจากแกลลอรี่และเขียนพิมพ์สูตร แล้วถามเจ้าของงานได้เลย
          </p>
        </div>

        <Button
          onClick={() => setIsShareModalOpen(true)}
          variant="primary"
          className="self-start md:self-auto shrink-0 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>แชร์ตัวอย่างงาน (+100 XP)</span>
        </Button>
      </div>

      {/* Filter Tabs and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Subject Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {subjects.map((sub) => (
            <button
              key={sub}
              onClick={() => setSelectedSubject(sub)}
              className={`h-9 px-4 rounded-full text-xs md:text-sm font-medium transition-colors whitespace-nowrap border ${
                selectedSubject === sub
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : 'bg-white text-slate-700 border-[#E3DCCB] hover:bg-slate-50'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาตัวอย่างงาน..."
            className="w-full h-9 pl-9 pr-3 text-xs md:text-sm bg-white border border-[#E3DCCB] rounded-full focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>
      </div>

      {/* Feed of Student Work Articles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredWorks.map((work) => {
          const hasImages = Boolean(work.images && work.images.length > 0);
          const hasNotes = Boolean(work.notesHandwriting && work.notesHandwriting.trim());

          return (
            <article
              key={work.id}
              className="bg-white border border-[#E3DCCB] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Author & Grade Header */}
                <div className="px-5 pt-4 text-xs md:text-[13px] text-slate-500 flex items-center justify-between">
                  <div>
                    <b className="text-slate-900 font-semibold">{work.authorName}</b>
                    <span> · {work.authorGrade} · </span>
                    <span className="text-brand-600 font-medium">{work.subject}</span>
                  </div>
                  {work.tags && work.tags[0] && (
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                      #{work.tags[0]}
                    </span>
                  )}
                </div>

                {/* Title */}
                <Link to={`/app/study-space/${work.id}`}>
                  <h2 className="px-5 mt-1.5 mb-3 text-base md:text-lg font-bold text-slate-900 hover:text-brand-600 transition-colors">
                    {work.title}
                  </h2>
                </Link>

                {/* Preview Box: Photo if uploaded, else Notebook Paper */}
                <Link to={`/app/study-space/${work.id}`} className="block mx-5">
                  {hasImages ? (
                    <div className="relative h-44 rounded-xl overflow-hidden border border-[#E3DCCB] bg-slate-100 group">
                      <img
                        src={work.images![0]}
                        alt={work.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                      <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
                        {hasNotes && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900/75 text-white text-[11px] font-medium backdrop-blur-xs">
                            <FileText className="w-3 h-3" />
                            <span>มีโน้ตสูตร</span>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900/75 text-white text-[11px] font-medium backdrop-blur-xs">
                          <Camera className="w-3 h-3" />
                          <span>
                            {work.images!.length > 1
                              ? `${work.images!.length} รูป`
                              : 'รูปถ่ายงาน'}
                          </span>
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="h-36 rounded-xl notebook-paper px-4 py-3 text-xl md:text-2xl text-blue-900 select-none overflow-hidden cursor-pointer shadow-inner border border-[#DCE6F5]/80 hover:border-brand-300 transition-colors">
                      <div className="whitespace-pre-line">{work.notesHandwriting}</div>
                    </div>
                  )}
                </Link>

                {/* Short explanation summary */}
                <p className="px-5 my-3 text-xs md:text-sm text-slate-700 leading-relaxed line-clamp-2">
                  {work.explanation}
                </p>
              </div>

              {/* Actions Bar (Helpful, Comments count, Save button) */}
              <div className="flex items-center gap-4 px-5 py-3 border-t border-surface-divider text-xs md:text-sm text-slate-600 bg-slate-50/50">
                {/* Helpful Reaction Button */}
                <button
                  onClick={() => voteHelpful(work.id)}
                  className={`inline-flex items-center gap-1.5 transition-colors font-medium ${
                    work.userVotedHelpful
                      ? 'text-brand-600 font-bold'
                      : 'text-slate-600 hover:text-brand-600'
                  }`}
                  title="กดว่ามีประโยชน์"
                >
                  <ThumbsUp
                    className={`w-4 h-4 ${work.userVotedHelpful ? 'fill-brand-600' : ''}`}
                  />
                  <span>ช่วยได้ {work.helpfulCount}</span>
                </button>

                {/* Questions & Comments Link */}
                <Link
                  to={`/app/study-space/${work.id}`}
                  className="inline-flex items-center gap-1.5 text-slate-600 hover:text-brand-600 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>คำถาม {work.questionsCount}</span>
                </Link>

                {/* Save Button */}
                <button
                  onClick={() => toggleSaveWork(work.id)}
                  className={`ml-auto inline-flex items-center gap-1 text-xs md:text-sm font-semibold transition-colors ${
                    work.isSaved ? 'text-amber-600' : 'text-brand-600 hover:text-brand-700'
                  }`}
                >
                  {work.isSaved ? (
                    <>
                      <BookmarkCheck className="w-4 h-4 fill-amber-600" />
                      <span>บันทึกแล้ว</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" />
                      <span>บันทึก</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Share Work Modal */}
      <Modal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        title="แชร์ตัวอย่างงานของคุณ"
        description="ส่งได้ทั้งรูปถ่ายจากแกลลอรี่ หรือเขียนพิมพ์สูตรบนกระดาษสมุด (หรือทั้งสองอย่าง) รับทันที 100 XP"
        maxWidth="lg"
      >
        <form onSubmit={handleShareSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              หัวข้องาน / ชื่อโจทย์ <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น วิธีแปลงเลขฐานสองเป็นฐานสิบ หรือ สรุปชีวะบทที่ 3"
              className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">วิชา</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value as SubjectCategory)}
                className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl bg-white"
              >
                <option value="คณิตศาสตร์">คณิตศาสตร์</option>
                <option value="วิทยาศาสตร์">วิทยาศาสตร์</option>
                <option value="ภาษาอังกฤษ">ภาษาอังกฤษ</option>
                <option value="สังคมศึกษา">สังคมศึกษา</option>
                <option value="ภาษาไทย">ภาษาไทย</option>
                <option value="คอมพิวเตอร์">คอมพิวเตอร์</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">แท็ก (คั่นด้วยจุลภาค)</label>
              <input
                type="text"
                value={tagsStr}
                onChange={(e) => setTagsStr(e.target.value)}
                placeholder="เช่น สมการ, วิธีลัด, สรุปสอบ"
                className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl bg-white"
              />
            </div>
          </div>

          {/* Photo Upload from Gallery */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-700">
                แนบรูปถ่ายงาน / เลือกรูปจากแกลลอรี่
              </label>
              <span className="text-[11px] text-slate-400">
                {images.length}/{MAX_IMAGES} รูป
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />

            <div
              onClick={() => images.length < MAX_IMAGES && fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-4 text-center transition-colors ${
                images.length >= MAX_IMAGES
                  ? 'border-slate-200 bg-slate-50 cursor-not-allowed opacity-60'
                  : isDragging
                  ? 'border-brand-500 bg-brand-50/70 cursor-pointer'
                  : 'border-slate-300 hover:border-brand-400 hover:bg-brand-50/30 cursor-pointer'
              }`}
            >
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                  <ImagePlus className="w-5 h-5" />
                </div>
                <div className="text-xs md:text-sm font-semibold text-slate-700">
                  {isUploadingImage
                    ? 'กำลังเตรียมรูปภาพ...'
                    : 'กดเพื่อเลือกรูปจากแกลลอรี่ หรือลากรูปมาวางที่นี่'}
                </div>
                <div className="text-[11px] text-slate-400">
                  รองรับไฟล์รูปภาพ (JPG, PNG, WEBP) สูงสุด {MAX_IMAGES} รูป
                </div>
              </div>
            </div>

            {/* Uploaded Image Previews */}
            {images.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 mt-3">
                {images.map((imgSrc, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-square rounded-xl overflow-hidden border border-surface-border bg-slate-100 group"
                  >
                    <img
                      src={imgSrc}
                      alt={`รูปที่ ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-slate-900/75 hover:bg-red-600 text-white flex items-center justify-center transition-colors"
                      title="ลบรูปนี้"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Optional Handwriting / Formula Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              เขียนโน้ต / พิมพ์สูตรบนกระดาษสมุด{' '}
              <span className="text-slate-400 font-normal">
                {images.length > 0 ? '(ไม่บังคับ)' : '(หรือแนบรูปถ่ายด้านบน)'}
              </span>
            </label>
            <div className="text-[11px] text-slate-400 mb-1">
              เหมาะสำหรับพิมพ์สูตรหรือวิธีทำสั้นๆ ข้อความในช่องนี้จะแสดงผลบนกระดาษสมุดนักเรียน
            </div>
            <textarea
              rows={3}
              value={notesHandwriting}
              onChange={(e) => setNotesHandwriting(e.target.value)}
              placeholder="เช่น 2x + 4 = 10&#10;2x = 6&#10;x = 3"
              className="w-full p-3 text-base notebook-paper text-blue-900 border border-[#E3DCCB] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              คำอธิบายวิธีคิด / เทคนิค <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="อธิบายขั้นตอนสั้นๆ ให้เพื่อนเข้าใจว่าเริ่มคิดจากตรงไหน และมีข้อควรระวังอะไรบ้าง..."
              className="w-full p-3 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-surface-divider">
            <Button type="button" variant="outline" onClick={() => setIsShareModalOpen(false)}>
              ยกเลิก
            </Button>
            <Button type="submit" variant="primary" disabled={isUploadingImage}>
              <Sparkles className="w-4 h-4 text-amber-300" />
              แชร์ลง Study Space
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
