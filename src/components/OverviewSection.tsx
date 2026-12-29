import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowLeft, CalendarCheck, Play, Wallet } from 'lucide-react';
import {
  ActiveTab,
  formatPoints,
  formatUsd,
  pointsToUsd,
  TransactionRecord,
  UserProfile,
} from '../types';
import { computeDailyBonus } from '../lib/rewardsService';

interface OverviewSectionProps {
  profile: UserProfile;
  transactions: TransactionRecord[];
  completedTodayCount: number;
  totalDailyAds: number;
  loadingData: boolean;
  onClaimDailyBonus: () => Promise<void>;
  claimingDaily: boolean;
  onNavigate: (tab: ActiveTab) => void;
}

const TX_TYPE_LABELS: Record<TransactionRecord['type'], string> = {
  ad_video: 'إعلان فيديو',
  ad_banner: 'معاينة إعلانية',
  offer: 'استبيان / عرض',
  daily_bonus: 'مكافأة يومية',
  referral: 'عمولة إحالة',
  withdrawal: 'طلب سحب',
};

export function OverviewSection({
  profile,
  transactions,
  completedTodayCount,
  totalDailyAds,
  loadingData,
  onClaimDailyBonus,
  claimingDaily,
  onNavigate,
}: OverviewSectionProps) {
  const dailyState = useMemo(() => computeDailyBonus(profile), [profile]);

  // Build real 7-day chart series from Firestore transactions
  const chartData = useMemo(() => {
    const days: { key: string; label: string; points: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      const label = d.toLocaleDateString('ar-EG', { weekday: 'short' });
      days.push({ key, label, points: 0 });
    }

    const bucket = new Map(days.map((d) => [d.key, d]));
    for (const tx of transactions) {
      if (tx.points <= 0 || !tx.createdAt) continue;
      const dt = tx.createdAt.toDate();
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
        dt.getDate()
      ).padStart(2, '0')}`;
      const item = bucket.get(key);
      if (item) {
        item.points += tx.points;
      }
    }

    return days;
  }, [transactions]);

  const hasChartActivity = chartData.some((d) => d.points > 0);
  const currentUsd = pointsToUsd(profile.pointsBalance);
  const totalEarnedUsd = pointsToUsd(profile.totalEarnedPoints);

  return (
    <div className="space-y-8">
      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-200">
        <div className="p-5">
          <p className="text-xs text-slate-500 mb-1.5">الرصيد المتاح للسحب</p>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {formatUsd(currentUsd)}
          </p>
          <p className="text-xs text-emerald-700 font-mono tabular-nums mt-1">
            {formatPoints(profile.pointsBalance)} نقطة
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs text-slate-500 mb-1.5">إجمالي الأرباح التراكمية</p>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {formatUsd(totalEarnedUsd)}
          </p>
          <p className="text-xs text-slate-500 font-mono tabular-nums mt-1">
            {formatPoints(profile.totalEarnedPoints)} نقطة مكتسبة
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs text-slate-500 mb-1.5">الإعلانات المكتملة</p>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {formatPoints(profile.totalAdsWatched)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            اليوم: {completedTodayCount} من {totalDailyAds} متاح
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs text-slate-500 mb-1.5">سلسلة الدخول اليومي</p>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {profile.streakDays} يوم
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {dailyState.canClaim ? 'مكافأة اليوم جاهزة' : 'تم الاستلام اليوم'}
          </p>
        </div>
      </div>

      {/* Daily Check-in Bonus Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">مكافأة الحضور اليومي</h2>
            <p className="text-sm text-slate-600 mt-1">
              {dailyState.canClaim
                ? `يمكنك الآن استلام +${formatPoints(dailyState.bonusPoints)} نقطة لليوم رقم ${dailyState.nextStreak} من سلسلتك.`
                : `أحسنت! تم استلام مكافأة اليوم. عد غداً لمواصلة السلسلة ورفع المكافأة اليومية.`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onClaimDailyBonus}
            disabled={!dailyState.canClaim || claimingDaily}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-500 transition-colors whitespace-nowrap shrink-0"
          >
            {claimingDaily
              ? 'جاري الإضافة...'
              : dailyState.canClaim
                ? `استلام +${dailyState.bonusPoints} نقطة`
                : 'تم استلام مكافأة اليوم'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('ads')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4" />
            <span>مشاهدة الإعلانات</span>
          </button>
        </div>
      </div>

      {/* Main Split: Chart + Quick Actions */}
      <div className="grid lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">أرباح آخر 7 أيام</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                مجموع النقاط المكتسبة يومياً من الإعلانات والمهام والمكافآت
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 whitespace-nowrap">
              بالنقاط
            </span>
          </div>

          <div className="h-60 w-full">
            {hasChartActivity ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="emeraldFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#047857" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#047857" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    formatter={(val) => [`${formatPoints(Number(val))} نقطة`, 'الأرباح']}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                      direction: 'rtl',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="points"
                    stroke="#047857"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#emeraldFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center bg-slate-50 rounded-lg border border-dashed border-slate-200 p-6">
                <p className="text-sm font-semibold text-slate-800 mb-1">
                  لا توجد أرباح مسجّلة خلال آخر 7 أيام بعد
                </p>
                <p className="text-xs text-slate-500 mb-4 max-w-sm">
                  ابدأ باستلام مكافأة الدخول اليومي أو مشاهدة أول إعلان ليظهر رسم أرباحك هنا تلقائياً.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('ads')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors"
                >
                  تصفّح الإعلانات المتاحة
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-1">هدف السحب التالي</h2>
            <p className="text-xs text-slate-500 mb-5">
              الحد الأدنى لطلب السحب عبر المحفظة المحلية هو 1,000 نقطة ($1.00).
            </p>

            <div className="flex items-baseline justify-between mb-2">
              <span className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
                {formatPoints(profile.pointsBalance)} / 1,000
              </span>
              <span className="text-xs font-mono tabular-nums text-emerald-700 font-medium">
                {Math.min(100, Math.round((profile.pointsBalance / 1000) * 100))}%
              </span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-700 origin-right transition-transform duration-300"
                style={{
                  transform: `scaleX(${Math.min(1, profile.pointsBalance / 1000)})`,
                }}
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onNavigate('offers')}
              className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium text-slate-800 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <span>استبيانات وعروض بعائد أعلى</span>
              <ArrowLeft className="w-4 h-4 text-slate-500" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('wallet')}
              className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100/70 rounded-lg transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Wallet className="w-4 h-4" />
                الانتقال إلى المحفظة والسحب
              </span>
              <ArrowLeft className="w-4 h-4 text-emerald-700" />
            </button>
          </div>
        </div>
      </div>

      {/* Recent Transactions Ledger */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 className="text-base font-bold text-slate-900">أحدث الحركات المالية</h2>
          <button
            type="button"
            onClick={() => onNavigate('wallet')}
            className="text-xs font-medium text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
          >
            عرض السجل الكامل
          </button>
        </div>

        {loadingData ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-10 bg-slate-100 rounded animate-pulse" />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-700">سجل معاملاتك فارغ حالياً</p>
            <p className="text-xs text-slate-500 mt-1">
              كل إعلان تشاهده أو مكافأة تستلمها أو طلب سحب ستظهر تفاصيله هنا.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-5 font-semibold">الوصف</th>
                  <th className="py-3 px-4 font-semibold">النوع</th>
                  <th className="py-3 px-4 font-semibold">التاريخ</th>
                  <th className="py-3 px-5 font-semibold text-left">القيمة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.slice(0, 6).map((tx) => {
                  const isPositive = tx.points > 0;
                  const dateText = tx.createdAt
                    ? tx.createdAt.toDate().toLocaleDateString('ar-EG', {
                        month: 'short',
                        day: 'numeric',
                      })
                    : 'الآن';
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-5 font-medium text-slate-900">{tx.title}</td>
                      <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {TX_TYPE_LABELS[tx.type]}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {dateText}
                      </td>
                      <td
                        className={`py-3 px-5 font-mono tabular-nums font-semibold text-left whitespace-nowrap ${
                          isPositive ? 'text-emerald-700' : 'text-slate-700'
                        }`}
                      >
                        {isPositive ? '+' : ''}
                        {formatPoints(tx.points)} نقطة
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
