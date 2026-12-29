import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { UserProfile } from '../types';

interface ReferralsSectionProps {
  profile: UserProfile;
}

export function ReferralsSection({ profile }: ReferralsSectionProps) {
  const [copiedKey, setCopiedKey] = useState<'code' | 'link' | null>(null);
  const inviteUrl = `${window.location.origin}/?ref=${profile.referralCode}`;

  const copyText = async (text: string, key: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
        <h2 className="text-xl font-bold text-slate-900 mb-2">برنامج إحالة الأصدقاء</h2>
        <p className="text-sm text-slate-600 max-w-2xl leading-relaxed mb-6">
          شارك رابط الدعوة الخاص بك مع أصدقائك أو متابعيك على الشبكات الاجتماعية. كل صديق يبدأ
          بمشاهدة الإعلانات عبر رابطك يمنحك نسبة عمولة إضافية من أرباحه دون أن ينقص من رصيده شيء.
        </p>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
            <p className="text-xs text-slate-500 mb-1.5">رمز الدعوة الخاص بك</p>
            <div className="flex items-center justify-between gap-3">
              <span
                dir="ltr"
                className="font-mono text-lg font-bold text-slate-900 tracking-wide"
              >
                {profile.referralCode}
              </span>
              <button
                type="button"
                onClick={() => copyText(profile.referralCode, 'code')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                {copiedKey === 'code' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    تم النسخ
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    نسخ الرمز
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
            <p className="text-xs text-slate-500 mb-1.5">رابط الإحالة المباشر</p>
            <div className="flex items-center justify-between gap-3">
              <span
                dir="ltr"
                className="font-mono text-xs text-slate-700 truncate max-w-[260px]"
              >
                {inviteUrl}
              </span>
              <button
                type="button"
                onClick={() => copyText(inviteUrl, 'link')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-700 rounded-md hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
              >
                {copiedKey === 'link' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    تم النسخ
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    نسخ الرابط
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Commission Tiers Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-bold text-slate-900">شرائح عمولة الإحالة</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-5 font-semibold">المستوى</th>
                <th className="py-3 px-4 font-semibold">عدد الأصدقاء النشطين</th>
                <th className="py-3 px-4 font-semibold">نسبة العمولة</th>
                <th className="py-3 px-5 font-semibold">مكافأة التفعيل الأول</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-3.5 px-5 font-semibold text-slate-900">أساسي</td>
                <td className="py-3.5 px-4 font-mono tabular-nums text-slate-600">1 – 10</td>
                <td className="py-3.5 px-4 font-mono tabular-nums text-emerald-700 font-semibold">
                  10%
                </td>
                <td className="py-3.5 px-5 font-mono tabular-nums text-slate-700">+100 نقطة</td>
              </tr>
              <tr>
                <td className="py-3.5 px-5 font-semibold text-slate-900">متقدم</td>
                <td className="py-3.5 px-4 font-mono tabular-nums text-slate-600">11 – 50</td>
                <td className="py-3.5 px-4 font-mono tabular-nums text-emerald-700 font-semibold">
                  15%
                </td>
                <td className="py-3.5 px-5 font-mono tabular-nums text-slate-700">+150 نقطة</td>
              </tr>
              <tr>
                <td className="py-3.5 px-5 font-semibold text-slate-900">شريك</td>
                <td className="py-3.5 px-4 font-mono tabular-nums text-slate-600">+50</td>
                <td className="py-3.5 px-4 font-mono tabular-nums text-emerald-700 font-semibold">
                  20%
                </td>
                <td className="py-3.5 px-5 font-mono tabular-nums text-slate-700">+250 نقطة</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
