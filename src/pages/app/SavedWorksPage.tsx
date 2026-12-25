import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  BookmarkCheck,
  ArrowRight,
  Camera,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/common/Button';

export const SavedWorksPage: React.FC = () => {
  const { studyWorks, toggleSaveWork } = useApp();

  const savedWorks = studyWorks.filter((w) => w.isSaved);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Bar */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
          ผลงานที่บันทึกไว้
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          คลังตัวอย่างงานและวิธีคิดที่คุณเซฟเก็บไว้ทบทวนก่อนสอบ
        </p>
      </div>

      {/* List of Saved Works */}
      {savedWorks.length === 0 ? (
        <div className="bg-white border border-surface-border rounded-2xl p-16 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <Bookmark className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-800">
            ยังไม่มีตัวอย่างงานที่บันทึกไว้
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            สำรวจ Study Space แล้วกดปุ่ม "บันทึก" เพื่อเก็บตัวอย่างวิธีคิดของเพื่อนมาไว้ตรงนี้
          </p>
          <Link to="/app/study-space">
            <Button variant="primary" size="sm">
              ไปที่ Study Space
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {savedWorks.map((work) => (
            <article
              key={work.id}
              className="bg-white border border-[#E3DCCB] rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="px-5 pt-4 text-xs text-slate-500 flex items-center justify-between">
                  <div>
                    <b className="text-slate-900 font-semibold">{work.authorName}</b>
                    <span> · {work.authorGrade} · </span>
                    <span className="text-brand-600 font-medium">{work.subject}</span>
                  </div>
                  <button
                    onClick={() => toggleSaveWork(work.id)}
                    className="text-amber-600 hover:text-red-600 transition-colors"
                    title="ยกเลิกการบันทึก"
                  >
                    <BookmarkCheck className="w-4 h-4 fill-amber-600" />
                  </button>
                </div>

                {/* Title */}
                <Link to={`/app/study-space/${work.id}`}>
                  <h2 className="px-5 mt-2 mb-3 text-base md:text-lg font-bold text-slate-900 hover:text-brand-600 transition-colors">
                    {work.title}
                  </h2>
                </Link>

                {/* Photo or Notebook preview */}
                <Link to={`/app/study-space/${work.id}`} className="block mx-5">
                  {work.images && work.images.length > 0 ? (
                    <div className="relative h-36 rounded-xl overflow-hidden border border-[#E3DCCB] bg-slate-100">
                      <img
                        src={work.images[0]}
                        alt={work.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900/75 text-white text-[11px] font-medium">
                        <Camera className="w-3 h-3" />
                        <span>
                          {work.images.length > 1 ? `${work.images.length} รูป` : 'รูปถ่ายงาน'}
                        </span>
                      </span>
                    </div>
                  ) : (
                    <div className="h-32 rounded-xl notebook-paper px-4 py-3 text-xl text-blue-900 select-none overflow-hidden cursor-pointer border border-[#DCE6F5]/80 hover:border-brand-300 transition-colors">
                      <div className="whitespace-pre-line">{work.notesHandwriting}</div>
                    </div>
                  )}
                </Link>

                <p className="px-5 my-3 text-xs md:text-sm text-slate-700 line-clamp-2">
                  {work.explanation}
                </p>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-5 py-3 border-t border-surface-divider text-xs text-slate-500 bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <span>ช่วยได้ {work.helpfulCount}</span>
                  <span>คำถาม {work.questionsCount}</span>
                </div>
                <Link
                  to={`/app/study-space/${work.id}`}
                  className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:text-brand-700"
                >
                  <span>เปิดอ่าน</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
