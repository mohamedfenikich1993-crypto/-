import { useMemo, useState } from 'react';
import { CheckCircle2, Eye, FileText, Play } from 'lucide-react';
import { AdCampaignItem, formatPoints, formatUsd, pointsToUsd } from '../types';

interface AdsCatalogSectionProps {
  mode: 'ads' | 'offers';
  campaigns: AdCampaignItem[];
  completedCampaignIdsToday: Set<string>;
  onSelectCampaign: (campaign: AdCampaignItem) => void;
}

export function AdsCatalogSection({
  mode,
  campaigns,
  completedCampaignIdsToday,
  onSelectCampaign,
}: AdsCatalogSectionProps) {
  const [filter, setFilter] = useState<'all' | 'ad_video' | 'ad_banner'>('all');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleCampaigns = useMemo(() => {
    if (mode === 'offers') {
      return campaigns.filter((c) => c.type === 'offer');
    }
    const nonOffers = campaigns.filter((c) => c.type !== 'offer');
    if (filter === 'all') return nonOffers;
    return nonOffers.filter((c) => c.type === filter);
  }, [campaigns, filter, mode]);

  const availablePoints = visibleCampaigns
    .filter((c) => !completedCampaignIdsToday.has(c.id))
    .reduce((sum, c) => sum + c.rewardPoints, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {mode === 'ads' ? 'مركز مشاهدة الإعلانات' : 'الاستبيانات والعروض التفاعلية'}
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            مجموع المكافآت المتبقية اليوم في هذا القسم:{' '}
            <span className="font-mono tabular-nums font-semibold text-emerald-700">
              {formatPoints(availablePoints)} نقطة ({formatUsd(pointsToUsd(availablePoints))})
            </span>
          </p>
        </div>

        {mode === 'ads' && (
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              جميع الإعلانات
            </button>
            <button
              type="button"
              onClick={() => setFilter('ad_video')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filter === 'ad_video'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              فيديو
            </button>
            <button
              type="button"
              onClick={() => setFilter('ad_banner')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filter === 'ad_banner'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              معاينات سريعة
            </button>
          </div>
        )}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleCampaigns.map((camp) => {
          const done = completedCampaignIdsToday.has(camp.id);
          return (
            <article
              key={camp.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
            >
              {camp.type === 'ad_video' && (
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
                  {camp.imageUrl && !failedImages[camp.id] ? (
                    <img
                      src={camp.imageUrl}
                      alt={camp.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [camp.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center text-white"
                      style={{ backgroundColor: camp.accentColor }}
                    >
                      <Play className="w-9 h-9 opacity-85" />
                    </div>
                  )}
                </div>
              )}

              {camp.type !== 'ad_video' && (
                <div
                  className="px-5 py-6 text-white flex items-center justify-between"
                  style={{ backgroundColor: camp.accentColor }}
                >
                  <div>
                    <p className="text-xs text-white/75">{camp.sponsor}</p>
                    <p className="text-sm font-semibold mt-0.5">
                      {camp.type === 'offer' ? 'مهمة تفاعلية' : 'بطاقة إعلانية'}
                    </p>
                  </div>
                  {camp.type === 'offer' ? (
                    <FileText className="w-7 h-7 opacity-80" />
                  ) : (
                    <Eye className="w-7 h-7 opacity-80" />
                  )}
                </div>
              )}

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                  <span>{camp.sponsor}</span>
                  <span aria-hidden="true">·</span>
                  <span>{camp.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{camp.durationSeconds} ثانية</span>
                </div>

                <h3 className="text-base font-bold text-slate-900 leading-snug mb-2">
                  {camp.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-5 flex-1">
                  {camp.description}
                </p>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-bold text-emerald-700 font-mono tabular-nums">
                      +{formatPoints(camp.rewardPoints)} نقطة
                    </p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      {formatUsd(pointsToUsd(camp.rewardPoints))}
                    </p>
                  </div>

                  {done ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 whitespace-nowrap">
                      <CheckCircle2 className="w-4 h-4" />
                      مكتمل اليوم
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectCampaign(camp)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
                    >
                      {camp.actionLabel}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
