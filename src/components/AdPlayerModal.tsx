import { useEffect, useState } from 'react';
import { CheckCircle2, Eye, Pause, Play, X } from 'lucide-react';
import { AdCampaignItem, formatPoints, pointsToUsd, formatUsd } from '../types';

interface AdPlayerModalProps {
  campaign: AdCampaignItem | null;
  onClose: () => void;
  onComplete: (campaign: AdCampaignItem) => Promise<void>;
}

export function AdPlayerModal({ campaign, onClose, onComplete }: AdPlayerModalProps) {
  const [elapsed, setElapsed] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [questionError, setQuestionError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setElapsed(0);
    setIsPaused(false);
    setSelectedOption(null);
    setQuestionError(null);
    setSubmitting(false);
    setImgFailed(false);
  }, [campaign?.id]);

  // Pause countdown when tab loses focus to enforce real attention
  useEffect(() => {
    if (!campaign) return;
    const handleVis = () => {
      if (document.visibilityState !== 'visible') {
        setIsPaused(true);
      }
    };
    document.addEventListener('visibilitychange', handleVis);
    return () => document.removeEventListener('visibilitychange', handleVis);
  }, [campaign]);

  useEffect(() => {
    if (!campaign || isPaused || elapsed >= campaign.durationSeconds) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => Math.min(campaign.durationSeconds, prev + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [campaign, isPaused, elapsed]);

  if (!campaign) return null;

  const progress = Math.min(1, elapsed / Math.max(1, campaign.durationSeconds));
  const timerDone = elapsed >= campaign.durationSeconds;
  const remaining = Math.max(0, campaign.durationSeconds - elapsed);

  const handleClaim = async () => {
    if (!timerDone || submitting) return;

    if (campaign.question) {
      if (selectedOption === null) {
        setQuestionError('يرجى اختيار إجابة لتأكيد استلام المكافأة.');
        return;
      }
      if (
        campaign.question.correctIndex !== -1 &&
        selectedOption !== campaign.question.correctIndex
      ) {
        setQuestionError('الإجابة غير مطابقة لمحتوى الإعلان، يرجى المحاولة مرة أخرى.');
        return;
      }
    }

    setQuestionError(null);
    setSubmitting(true);
    try {
      await onComplete(campaign);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ad-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">
              {campaign.sponsor} · {campaign.category}
            </p>
            <h2
              id="ad-modal-title"
              className="text-base font-bold text-slate-900 truncate"
            >
              {campaign.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors shrink-0"
            aria-label="إغلاق نافذة الإعلان"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto p-6 space-y-5">
          {/* Ad Showcase Frame */}
          <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
            {campaign.imageUrl && !imgFailed ? (
              <img
                src={campaign.imageUrl}
                alt={campaign.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-white"
                style={{ backgroundColor: campaign.accentColor }}
              >
                <Eye className="w-10 h-10 mb-3 opacity-80" />
                <p className="text-xs text-white/75 mb-1">{campaign.sponsor}</p>
                <p className="text-xl font-bold max-w-md leading-snug">
                  {campaign.title}
                </p>
              </div>
            )}

            {/* Measured gradient scrim with playback HUD */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent p-4 text-white">
              <div className="flex items-center justify-between gap-3 mb-2.5 text-xs">
                <div className="flex items-center gap-2">
                  {!timerDone ? (
                    <button
                      type="button"
                      onClick={() => setIsPaused((p) => !p)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/15 hover:bg-white/25 rounded-md transition-colors"
                    >
                      {isPaused ? (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          <span>متابعة</span>
                        </>
                      ) : (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span>إيقاف مؤقت</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-emerald-300 font-medium">
                      <CheckCircle2 className="w-4 h-4" />
                      اكتملت مدة المشاهدة
                    </span>
                  )}
                </div>
                <span className="font-mono tabular-nums">
                  {timerDone ? 'جاهز للمطالبة' : `متبقي ${remaining} ث`}
                </span>
              </div>

              {/* Compositor-only progress bar */}
              <div className="h-1.5 w-full bg-white/25 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-400 origin-right transition-transform duration-300"
                  style={{ transform: `scaleX(${progress})` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <p className="text-sm text-slate-600 leading-relaxed max-w-lg">
              {campaign.description}
            </p>
            <div className="text-left shrink-0">
              <p className="text-xs text-slate-500">مكافأة الإكمال</p>
              <p className="text-lg font-bold text-emerald-700 font-mono tabular-nums">
                +{formatPoints(campaign.rewardPoints)} نقطة
              </p>
              <p className="text-xs text-slate-500 font-mono tabular-nums">
                {formatUsd(pointsToUsd(campaign.rewardPoints))}
              </p>
            </div>
          </div>

          {/* Pause reminder */}
          {isPaused && !timerDone && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
              تم إيقاف المؤقت مؤقتاً لضمان احتساب المشاهدة بشكل صحيح. اضغط على «متابعة» لإكمال العد.
            </div>
          )}

          {/* Post-view verification question */}
          {timerDone && campaign.question && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900">
                سؤال التحقق: {campaign.question.prompt}
              </p>
              <div className="space-y-2">
                {campaign.question.options.map((opt, idx) => {
                  const active = selectedOption === idx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setSelectedOption(idx);
                        setQuestionError(null);
                      }}
                      className={`w-full text-right px-4 py-3 text-sm rounded-lg border transition-colors ${
                        active
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-950 font-medium'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {questionError && (
                <p className="text-xs text-red-700" role="alert">
                  {questionError}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={handleClaim}
            disabled={!timerDone || submitting}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:bg-slate-300 disabled:text-slate-600 transition-colors whitespace-nowrap shrink-0"
          >
            {submitting
              ? 'جاري إضافة المكافأة...'
              : timerDone
                ? `استلام +${formatPoints(campaign.rewardPoints)} نقطة`
                : `انتظر ${remaining} ثانية`}
          </button>
        </div>
      </div>
    </div>
  );
}
