import { useState } from 'react';
import { CheckCircle2, Trash2 } from 'lucide-react';
import { AD_FORMAT_PRICING } from '../data/campaigns';
import { AdFormat, AdvertiserCampaign, formatPoints, formatUsd } from '../types';

interface AdvertiseSectionProps {
  campaigns: AdvertiserCampaign[];
  onCreateCampaign: (params: {
    brandName: string;
    headline: string;
    targetUrl: string;
    format: AdFormat;
    budgetUsd: number;
    estimatedViews: number;
  }) => Promise<void>;
  onDeleteCampaign: (campaignId: string) => Promise<void>;
}

const FORMAT_LABELS: Record<AdFormat, string> = {
  video_15s: 'فيديو 15 ثانية',
  video_30s: 'فيديو 30 ثانية',
  banner_visit: 'معاينة سريعة',
  survey_offer: 'استبيان تفاعلي',
};

const STATUS_LABELS: Record<AdvertiserCampaign['status'], { text: string; color: string }> = {
  under_review: { text: 'قيد المراجعة', color: 'text-amber-700' },
  active: { text: 'نشطة', color: 'text-emerald-700' },
  paused: { text: 'متوقفة', color: 'text-slate-500' },
};

export function AdvertiseSection({
  campaigns,
  onCreateCampaign,
  onDeleteCampaign,
}: AdvertiseSectionProps) {
  const [brandName, setBrandName] = useState('');
  const [headline, setHeadline] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [format, setFormat] = useState<AdFormat>('video_15s');
  const [budgetInput, setBudgetInput] = useState('50');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const selectedPricing =
    AD_FORMAT_PRICING.find((f) => f.id === format) ?? AD_FORMAT_PRICING[0];
  const budgetUsd = Math.max(0, Number(budgetInput) || 0);
  const estimatedViews =
    budgetUsd > 0 ? Math.round((budgetUsd / selectedPricing.cpmUsd) * 1000) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      await onCreateCampaign({
        brandName,
        headline,
        targetUrl,
        format,
        budgetUsd,
        estimatedViews,
      });
      setBrandName('');
      setHeadline('');
      setTargetUrl('');
      setBudgetInput('50');
      setSuccessMsg('تم إرسال طلب الحملة بنجاح وهو الآن قيد المراجعة.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر حفظ الحملة الإعلانية.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteCampaign(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900">إنشاء حملة إعلانية جديدة</h2>
            <p className="text-xs text-slate-500 mt-1">
              اعرض منتجك أو موقعك أمام المستخدمين النشطين بنظام مشاهدة موثّقة بسؤال تحقق.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="adv-brand" className="block text-xs font-semibold text-slate-700 mb-1.5">
                اسم العلامة التجارية
              </label>
              <input
                id="adv-brand"
                type="text"
                required
                maxLength={80}
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="مثال: متجر أفق"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-emerald-700 outline-none"
              />
            </div>

            <div>
              <label htmlFor="adv-budget" className="block text-xs font-semibold text-slate-700 mb-1.5">
                الميزانية (بالدولار USD)
              </label>
              <input
                id="adv-budget"
                type="number"
                required
                min={10}
                max={50000}
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:border-emerald-700 outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="adv-headline" className="block text-xs font-semibold text-slate-700 mb-1.5">
              عنوان الإعلان المختصر
            </label>
            <input
              id="adv-headline"
              type="text"
              required
              maxLength={120}
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="مثال: خصم 25% على جميع الأجهزة الذكية هذا الأسبوع"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-emerald-700 outline-none"
            />
          </div>

          <div>
            <label htmlFor="adv-url" className="block text-xs font-semibold text-slate-700 mb-1.5">
              رابط الصفحة المستهدفة
            </label>
            <input
              id="adv-url"
              type="url"
              dir="ltr"
              required
              maxLength={300}
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full px-3.5 py-2.5 text-sm text-left border border-slate-300 rounded-lg focus:border-emerald-700 outline-none"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">نوع الإعلان</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {AD_FORMAT_PRICING.map((item) => {
                const active = item.id === format;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFormat(item.id)}
                    className={`text-right p-3 rounded-lg border transition-colors ${
                      active
                        ? 'border-emerald-700 bg-emerald-50/60'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                      {formatUsd(item.cpmUsd)} لكل 1,000 مشاهدة
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs text-red-700" role="alert">
              {errorMsg}
            </p>
          )}
          {successMsg && (
            <p className="text-xs text-emerald-800 inline-flex items-center gap-1.5" role="status">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {successMsg}
            </p>
          )}

          <div className="pt-1 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              {submitting ? 'جاري إرسال الحملة...' : 'إرسال الحملة للمراجعة'}
            </button>
          </div>
        </form>

        {/* Live Calculator */}
        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <p className="text-xs text-slate-500 mb-1">الوصول التقديري للحملة</p>
            <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {formatPoints(estimatedViews)}
            </p>
            <p className="text-sm text-slate-600 mt-1">مشاهدة بشرية موثّقة</p>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">الصيغة المختارة</span>
              <span className="font-medium text-slate-900">{selectedPricing.label}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">سعر الألف مشاهدة (CPM)</span>
              <span className="font-mono tabular-nums text-slate-900">
                {formatUsd(selectedPricing.cpmUsd)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">الميزانية الإجمالية</span>
              <span className="font-mono tabular-nums font-semibold text-emerald-700">
                {formatUsd(budgetUsd)}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed pt-3 border-t border-slate-100">
            {selectedPricing.description}
          </p>
        </aside>
      </div>

      {/* User's Submitted Campaigns */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-bold text-slate-900">حملاتي الإعلانية</h3>
        </div>
        {campaigns.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            لم تقم بإنشاء أي حملة إعلانية بعد.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-5 font-semibold">العلامة والعنوان</th>
                  <th className="py-3 px-4 font-semibold">النوع</th>
                  <th className="py-3 px-4 font-semibold">الميزانية</th>
                  <th className="py-3 px-4 font-semibold">المشاهدات المتوقعة</th>
                  <th className="py-3 px-4 font-semibold">الحالة</th>
                  <th className="py-3 px-5 font-semibold text-left">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {campaigns.map((camp) => {
                  const st = STATUS_LABELS[camp.status];
                  return (
                    <tr key={camp.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-5">
                        <p className="font-semibold text-slate-900">{camp.brandName}</p>
                        <p className="text-xs text-slate-500 truncate max-w-xs">{camp.headline}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {FORMAT_LABELS[camp.format]}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-900 whitespace-nowrap">
                        {formatUsd(camp.budgetUsd)}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {formatPoints(camp.estimatedViews)}
                      </td>
                      <td className={`py-3 px-4 text-xs font-semibold whitespace-nowrap ${st.color}`}>
                        {st.text}
                      </td>
                      <td className="py-3 px-5 text-left whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleDelete(camp.id)}
                          disabled={deletingId === camp.id}
                          className="p-1.5 text-slate-400 hover:text-red-700 transition-colors disabled:opacity-50"
                          aria-label={`حذف حملة ${camp.brandName}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
