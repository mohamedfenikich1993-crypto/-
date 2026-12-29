import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { WITHDRAWAL_METHODS } from '../data/campaigns';
import {
  formatPoints,
  formatUsd,
  POINTS_PER_USD,
  pointsToUsd,
  TransactionRecord,
  UserProfile,
  WithdrawalMethod,
  WithdrawalRequest,
} from '../types';

interface WalletSectionProps {
  profile: UserProfile;
  withdrawals: WithdrawalRequest[];
  transactions: TransactionRecord[];
  onSubmitWithdrawal: (params: {
    method: WithdrawalMethod;
    accountDetails: string;
    points: number;
  }) => Promise<void>;
}

const STATUS_LABELS: Record<WithdrawalRequest['status'], { text: string; color: string }> = {
  pending: { text: 'قيد المراجعة', color: 'text-amber-700' },
  processing: { text: 'جاري التحويل', color: 'text-sky-700' },
  completed: { text: 'مكتمل', color: 'text-emerald-700' },
  rejected: { text: 'مرفوض', color: 'text-red-700' },
};

const METHOD_NAMES: Record<WithdrawalMethod, string> = {
  paypal: 'PayPal',
  vodafone_cash: 'المحفظة المحلية (كاش)',
  bank_transfer: 'تحويل بنكي (IBAN)',
  usdt_trc20: 'USDT (TRC20)',
};

const TX_TYPE_LABELS: Record<TransactionRecord['type'], string> = {
  ad_video: 'إعلان فيديو',
  ad_banner: 'معاينة إعلانية',
  offer: 'استبيان / عرض',
  daily_bonus: 'مكافأة يومية',
  referral: 'عمولة إحالة',
  withdrawal: 'طلب سحب',
};

export function WalletSection({
  profile,
  withdrawals,
  transactions,
  onSubmitWithdrawal,
}: WalletSectionProps) {
  const [selectedMethod, setSelectedMethod] = useState<WithdrawalMethod>('vodafone_cash');
  const [accountDetails, setAccountDetails] = useState('');
  const [pointsInput, setPointsInput] = useState('1000');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const methodInfo =
    WITHDRAWAL_METHODS.find((m) => m.id === selectedMethod) ?? WITHDRAWAL_METHODS[0];

  const parsedPoints = Math.max(0, Math.floor(Number(pointsInput) || 0));
  const usdValue = pointsToUsd(parsedPoints);
  const canSubmit =
    parsedPoints >= methodInfo.minPoints &&
    parsedPoints <= profile.pointsBalance &&
    accountDetails.trim().length >= 4 &&
    !submitting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (parsedPoints < methodInfo.minPoints) {
      setErrorMsg(
        `الحد الأدنى لهذه الوسيلة هو ${formatPoints(methodInfo.minPoints)} نقطة.`
      );
      return;
    }
    if (parsedPoints > profile.pointsBalance) {
      setErrorMsg('المبلغ المطلوب أكبر من رصيدك الحالي المتاح.');
      return;
    }
    if (accountDetails.trim().length < 4) {
      setErrorMsg('يرجى إدخال بيانات حساب الاستلام بشكل صحيح.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitWithdrawal({
        method: selectedMethod,
        accountDetails: accountDetails.trim(),
        points: parsedPoints,
      });
      setAccountDetails('');
      setPointsInput(String(methodInfo.minPoints));
      setSuccessMsg(
        `تم إرسال طلب سحب ${formatUsd(usdValue)} بنجاح، ويمكنك متابعة حالته في الجدول أدناه.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر إرسال طلب السحب.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Balance + Form Split */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <p className="text-xs text-slate-500 mb-1">الرصيد المتاح للسحب</p>
            <p className="text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {formatUsd(pointsToUsd(profile.pointsBalance))}
            </p>
            <p className="text-sm text-emerald-700 font-mono tabular-nums mt-1">
              {formatPoints(profile.pointsBalance)} نقطة
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">سعر التحويل</span>
              <span className="font-mono tabular-nums text-slate-900">
                {formatPoints(POINTS_PER_USD)} نقطة = $1.00
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">إجمالي ما ربحته</span>
              <span className="font-mono tabular-nums text-slate-900">
                {formatUsd(pointsToUsd(profile.totalEarnedPoints))}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">طلبات السحب المسجّلة</span>
              <span className="font-mono tabular-nums text-slate-900">
                {withdrawals.length}
              </span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <div>
            <h2 className="text-base font-bold text-slate-900">تقديم طلب سحب جديد</h2>
            <p className="text-xs text-slate-500 mt-1">
              يُخصم الرصيد فور تأكيد الطلب ويسجّل تلقائياً بحالة «قيد المراجعة».
            </p>
          </div>

          {/* Method selector */}
          <div className="grid sm:grid-cols-2 gap-3">
            {WITHDRAWAL_METHODS.map((m) => {
              const active = m.id === selectedMethod;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setSelectedMethod(m.id);
                    setErrorMsg(null);
                  }}
                  className={`text-right p-3.5 rounded-lg border transition-colors ${
                    active
                      ? 'border-emerald-700 bg-emerald-50/60 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <p className="text-sm font-semibold">{m.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                    الحد الأدنى: {formatPoints(m.minPoints)} نقطة · {m.etaText}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="wd-points"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                عدد النقاط المطلوب سحبها
              </label>
              <input
                id="wd-points"
                type="number"
                min={methodInfo.minPoints}
                step={100}
                value={pointsInput}
                onChange={(e) => setPointsInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg bg-white focus:border-emerald-700 outline-none"
              />
              <div className="flex items-center justify-between text-xs text-slate-500 mt-1.5">
                <span className="font-mono tabular-nums">
                  يعادل {formatUsd(usdValue)}
                </span>
                <button
                  type="button"
                  onClick={() => setPointsInput(String(profile.pointsBalance))}
                  className="text-emerald-700 font-medium hover:underline"
                >
                  سحب كامل الرصيد
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="wd-account"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                {methodInfo.inputLabel}
              </label>
              <input
                id="wd-account"
                type="text"
                dir="ltr"
                placeholder={methodInfo.placeholder}
                value={accountDetails}
                onChange={(e) => setAccountDetails(e.target.value)}
                maxLength={160}
                className="w-full px-3.5 py-2.5 text-sm text-left border border-slate-300 rounded-lg bg-white focus:border-emerald-700 outline-none"
              />
              <p className="text-xs text-slate-500 mt-1.5">
                {methodInfo.feeText} · {methodInfo.etaText}
              </p>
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
              disabled={!canSubmit}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-500 transition-colors whitespace-nowrap shrink-0"
            >
              {submitting ? 'جاري تسجيل الطلب...' : `تأكيد سحب ${formatUsd(usdValue)}`}
            </button>
          </div>
        </form>
      </div>

      {/* Withdrawals Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-900">سجل طلبات السحب</h2>
        </div>

        {withdrawals.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            لم تقم بتقديم أي طلب سحب بعد.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-5 font-semibold">الوسيلة</th>
                  <th className="py-3 px-4 font-semibold">الحساب</th>
                  <th className="py-3 px-4 font-semibold">المبلغ</th>
                  <th className="py-3 px-4 font-semibold">الحالة</th>
                  <th className="py-3 px-5 font-semibold">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {withdrawals.map((wd) => {
                  const st = STATUS_LABELS[wd.status];
                  const dt = wd.createdAt
                    ? wd.createdAt.toDate().toLocaleDateString('ar-EG', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                    : 'الآن';
                  return (
                    <tr key={wd.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-5 font-medium text-slate-900 whitespace-nowrap">
                        {METHOD_NAMES[wd.method]}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-600 max-w-[200px] truncate" dir="ltr">
                        {wd.accountDetails}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        {formatUsd(wd.amountUsd)}
                      </td>
                      <td className={`py-3 px-4 text-xs font-semibold whitespace-nowrap ${st.color}`}>
                        {st.text}
                      </td>
                      <td className="py-3 px-5 text-xs text-slate-500 whitespace-nowrap">
                        {dt}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Full Transaction Ledger */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-900">كشف الحساب التفصيلي</h2>
        </div>

        {transactions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            لا توجد حركات مسجلة في كشف حسابك بعد.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-5 font-semibold">الوصف</th>
                  <th className="py-3 px-4 font-semibold">النوع</th>
                  <th className="py-3 px-4 font-semibold">التاريخ</th>
                  <th className="py-3 px-4 font-semibold">النقاط</th>
                  <th className="py-3 px-5 font-semibold text-left">الدولار</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => {
                  const pos = tx.points > 0;
                  const dt = tx.createdAt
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
                        {dt}
                      </td>
                      <td
                        className={`py-3 px-4 font-mono tabular-nums font-semibold whitespace-nowrap ${
                          pos ? 'text-emerald-700' : 'text-slate-700'
                        }`}
                      >
                        {pos ? '+' : ''}
                        {formatPoints(tx.points)}
                      </td>
                      <td className="py-3 px-5 font-mono tabular-nums text-xs text-slate-600 text-left whitespace-nowrap">
                        {pos ? '+' : ''}
                        {formatUsd(Math.abs(tx.amountUsd))}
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
