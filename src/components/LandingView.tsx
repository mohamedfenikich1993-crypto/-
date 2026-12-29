import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Play, ShieldCheck, Wallet } from 'lucide-react';
import { AD_CAMPAIGNS, HERO_STUDIO_IMAGE, WITHDRAWAL_METHODS } from '../data/campaigns';
import { formatPoints } from '../types';

interface LandingViewProps {
  onSignIn: () => void;
  authBusy: boolean;
  authError: string | null;
}

export function LandingView({ onSignIn, authBusy, authError }: LandingViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedAdIds, setFailedAdIds] = useState<Record<string, boolean>>({});

  const previewAds = AD_CAMPAIGNS.filter((c) => c.imageUrl).slice(0, 4);

  return (
    <div className="min-h-screen bg-[#F6F7F8] text-slate-900">
      {/* Top Bar Contract: Brand — 4 nav links — 1 primary CTA */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            مكاسب
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#how"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              كيف تربح
            </a>
            <a
              href="#campaigns"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              الإعلانات
            </a>
            <a
              href="#payouts"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              طرق السحب
            </a>
            <a
              href="#advertisers"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              للمعلنين
            </a>
          </nav>

          <button
            type="button"
            onClick={onSignIn}
            disabled={authBusy}
            className="px-4 py-2 text-sm font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {authBusy ? 'جاري الدخول...' : 'الدخول بحساب Google'}
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero Split */}
        <section className="max-w-6xl mx-auto px-6 pt-12 pb-10 lg:pt-16 lg:pb-14">
          <div className="grid lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-emerald-700 mb-3">
                منصة مكافآت إعلانية واضحة · رصيد فوري وسحب موثّق
              </p>
              <h1
                className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-slate-900 leading-[1.22] tracking-tight mb-5"
                style={{ textWrap: 'balance' }}
              >
                حوّل دقائق وقتك إلى أرباح يومية من الإعلانات والعروض
              </h1>
              <p className="text-base text-slate-600 leading-relaxed mb-8 max-w-xl">
                شاهد إعلانات الفيديو القصيرة، استعرض الحملات الإعلانية، وأكمل الاستبيانات السريعة
                لجمع النقاط وتحويلها إلى رصيد نقدي عبر وسائل سحب متعددة — مع سجل معاملات شفاف ومحدّث
                لحظياً في حسابك.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={authBusy}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>ابدأ جمع النقاط الآن</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <a
                  href="#campaigns"
                  className="px-4 py-3 text-sm font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  معاينة الإعلانات المتاحة
                </a>
              </div>

              {authError && (
                <p className="mt-4 text-sm text-red-700" role="alert">
                  {authError}
                </p>
              )}
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] sm:min-h-[360px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                {!heroImgFailed ? (
                  <img
                    src={HERO_STUDIO_IMAGE}
                    alt="لوحة متابعة الأرباح من الإعلانات عبر الهاتف الذكي"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full lg:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-900 to-emerald-950 text-white">
                    <Wallet className="w-10 h-10 mb-3 opacity-80" />
                    <p className="text-lg font-semibold">محفظة أرباح مكاسب</p>
                    <p className="text-sm text-slate-300 mt-1">
                      تتبّع مباشر لكل مشاهدة وسحب
                    </p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-6 text-white">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-200 mb-1">معدل التحويل الثابت</p>
                      <p className="text-lg font-semibold font-mono tabular-nums">
                        1,000 pts = $1.00
                      </p>
                    </div>
                    <p className="text-xs text-slate-200 whitespace-nowrap">
                      دفع شفاف · بدون رسوم خفية
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-column KPI strip below Hero split */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-200">
            <div className="p-5">
              <p className="text-xs text-slate-500 mb-1.5">قيمة النقاط</p>
              <p className="text-xl font-bold text-slate-900 font-mono tabular-nums">
                1,000 = $1
              </p>
              <p className="text-xs text-slate-500 mt-1">سعر صرف ثابت ومعلن</p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500 mb-1.5">الحد الأدنى للسحب</p>
              <p className="text-xl font-bold text-slate-900 font-mono tabular-nums">
                $1.00
              </p>
              <p className="text-xs text-slate-500 mt-1">عبر المحافظ المحلية</p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500 mb-1.5">عائد الإعلان الواحد</p>
              <p className="text-xl font-bold text-slate-900 font-mono tabular-nums">
                25 – 180
              </p>
              <p className="text-xs text-slate-500 mt-1">نقطة لكل حملة أو استبيان</p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500 mb-1.5">مكافأة الدخول اليومي</p>
              <p className="text-xl font-bold text-slate-900 font-mono tabular-nums">
                +25 – 150
              </p>
              <p className="text-xs text-slate-500 mt-1">تزيد مع استمرارية الأيام</p>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="border-t border-slate-200 bg-white">
          <div className="max-w-6xl mx-auto px-6 py-16">
            <div className="max-w-xl mb-10">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                آلية العمل في ثلاث خطوات واضحة
              </h2>
              <p className="text-sm text-slate-600">
                لا اشتراكات ولا خطوات معقدة؛ اربح فور تسجيل الدخول من أي جهاز مع حفظ تلقائي لرصيدك.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="pt-4 border-t border-slate-200">
                <span className="text-xs font-mono text-emerald-700 font-medium">01</span>
                <h3 className="text-lg font-semibold text-slate-900 mt-2 mb-2">
                  سجّل الدخول وفعّل رصيدك
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  ادخل بحساب Google في ثوانٍ ليُنشأ لك سجل مالي خاص، وتستلم مكافأة الدخول اليومي
                  المتزايدة مع كل يوم متتالٍ.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-200">
                <span className="text-xs font-mono text-emerald-700 font-medium">02</span>
                <h3 className="text-lg font-semibold text-slate-900 mt-2 mb-2">
                  شاهد الإعلانات وأجب على التحقق
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  اختر إعلان فيديو قصير أو معاينة سريعة أو استبيان رأي، أكمل المؤقت وسؤال التحقق،
                  وتُضاف النقاط فوراً إلى محفظتك.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-200">
                <span className="text-xs font-mono text-emerald-700 font-medium">03</span>
                <h3 className="text-lg font-semibold text-slate-900 mt-2 mb-2">
                  اطلب السحب بالوسيلة المناسبة
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  عند وصولك إلى 1,000 نقطة فأكثر، قدّم طلب سحب عبر المحفظة المحلية أو PayPal أو USDT
                  أو التحويل البنكي وتابع حالته من لوحة المحفظة.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Campaigns Preview */}
        <section id="campaigns" className="border-t border-slate-200 bg-[#F6F7F8]">
          <div className="max-w-6xl mx-auto px-6 py-16">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">
                  نماذج الحملات الإعلانية المتاحة يومياً
                </h2>
                <p className="text-sm text-slate-600">
                  تتجدد الإعلانات يومياً وتختلف مكافآتها حسب مدة المشاهدة ونوع التفاعل.
                </p>
              </div>
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap shrink-0"
              >
                <span>ادخل لمشاهدة جميع الحملات</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {previewAds.map((ad) => (
                <article
                  key={ad.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
                    {ad.imageUrl && !failedAdIds[ad.id] ? (
                      <img
                        src={ad.imageUrl}
                        alt={ad.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedAdIds((prev) => ({ ...prev, [ad.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-800 text-white">
                        <Play className="w-8 h-8 opacity-80" />
                      </div>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                      <span>{ad.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{ad.durationSeconds} ثانية</span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 leading-snug mb-3 flex-1">
                      {ad.title}
                    </h3>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-sm">
                      <span className="font-mono tabular-nums font-semibold text-emerald-700">
                        +{formatPoints(ad.rewardPoints)} نقطة
                      </span>
                      <button
                        type="button"
                        onClick={onSignIn}
                        className="text-xs font-medium text-slate-700 hover:text-emerald-700 transition-colors"
                      >
                        مشاهدة
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Payout Methods Table */}
        <section id="payouts" className="border-t border-slate-200 bg-white">
          <div className="max-w-6xl mx-auto px-6 py-16">
            <div className="max-w-xl mb-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                طرق السحب والحدود الدنيا
              </h2>
              <p className="text-sm text-slate-600">
                كل طلب سحب يوثق مباشرة في سجل معاملاتك ويُخصم من رصيد النقاط بشكل متزامن وآمن.
              </p>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-sm text-right">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-semibold">وسيلة السحب</th>
                    <th className="py-3 px-4 font-semibold">الوصف</th>
                    <th className="py-3 px-4 font-semibold">الحد الأدنى</th>
                    <th className="py-3 px-4 font-semibold">الرسوم</th>
                    <th className="py-3 px-4 font-semibold">مدة المعالجة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {WITHDRAWAL_METHODS.map((method) => (
                    <tr key={method.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        {method.name}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{method.subtitle}</td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-slate-900 whitespace-nowrap">
                        {formatPoints(method.minPoints)} نقطة
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {method.feeText}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {method.etaText}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Advertiser Banner */}
        <section id="advertisers" className="border-t border-slate-200 bg-[#F6F7F8]">
          <div className="max-w-6xl mx-auto px-6 py-16">
            <div className="bg-white border border-slate-200 rounded-xl p-8 lg:p-10 grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8">
                <h2 className="text-2xl font-bold text-slate-900 mb-3">
                  هل ترغب في الإعلان عن منتجك أو خدمتك داخل مكاسب؟
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-5 max-w-2xl">
                  يمكنك إنشاء حملتك الإعلانية وحساب المشاهدات المتوقعة حسب الميزانية مباشرة من قسم
                  المعلنين داخل لوحة التحكم — مع نظام تحقق فعلي من مشاهدة كل إعلان.
                </p>
                <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    مشاهدات بشرية موثّقة بسؤال تحقق
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    ميزانية تبدأ من 10 دولارات فقط
                  </span>
                </div>
              </div>
              <div className="lg:col-span-4 flex lg:justify-end">
                <button
                  type="button"
                  onClick={onSignIn}
                  className="px-6 py-3 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  أطلق حملتك الإعلانية
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} مكاسب. جميع الحقوق محفوظة.</p>
          <div className="flex items-center gap-6">
            <a href="#how" className="hover:text-slate-900 transition-colors">
              كيف تربح
            </a>
            <a href="#payouts" className="hover:text-slate-900 transition-colors">
              طرق السحب
            </a>
            <a href="#advertisers" className="hover:text-slate-900 transition-colors">
              للمعلنين
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
