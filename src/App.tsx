import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FileText,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  PlayCircle,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingView } from './components/LandingView';
import { OverviewSection } from './components/OverviewSection';
import { AdsCatalogSection } from './components/AdsCatalogSection';
import { WalletSection } from './components/WalletSection';
import { ReferralsSection } from './components/ReferralsSection';
import { AdvertiseSection } from './components/AdvertiseSection';
import { AdPlayerModal } from './components/AdPlayerModal';
import { AD_CAMPAIGNS } from './data/campaigns';
import {
  claimAdCampaignReward,
  claimDailyBonus,
  createAdvertiserCampaign,
  createWithdrawalRequest,
  deleteAdvertiserCampaign,
  loadDashboardData,
} from './lib/rewardsService';
import {
  ActiveTab,
  AdCampaignItem,
  AdCompletionRecord,
  AdFormat,
  AdvertiserCampaign,
  formatPoints,
  formatUsd,
  pointsToUsd,
  TransactionRecord,
  WithdrawalMethod,
  WithdrawalRequest,
} from './types';

const NAV_ITEMS: { id: ActiveTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
  { id: 'ads', label: 'مشاهدة الإعلانات', icon: PlayCircle },
  { id: 'offers', label: 'الاستبيانات والعروض', icon: FileText },
  { id: 'wallet', label: 'المحفظة والسحب', icon: Wallet },
  { id: 'referrals', label: 'دعوة الأصدقاء', icon: Users },
  { id: 'advertise', label: 'أعلن معنا', icon: Megaphone },
];

function DashboardShell() {
  const { user, profile, authReady, authBusy, authError, signInWithGoogle, signOut, refreshProfile } =
    useAuth();

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [completions, setCompletions] = useState<AdCompletionRecord[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [advertiserCampaigns, setAdvertiserCampaigns] = useState<AdvertiserCampaign[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const [activeAd, setActiveAd] = useState<AdCampaignItem | null>(null);
  const [claimingDaily, setClaimingDaily] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  }, []);

  const refreshAll = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const [data] = await Promise.all([loadDashboardData(user.uid), refreshProfile()]);
      setTransactions(data.transactions);
      setCompletions(data.completions);
      setWithdrawals(data.withdrawals);
      setAdvertiserCampaigns(data.advertiserCampaigns);
    } finally {
      setLoadingData(false);
    }
  }, [user, refreshProfile]);

  useEffect(() => {
    if (!authReady || !user) return;
    void refreshAll();
  }, [authReady, user, refreshAll]);

  const completedCampaignIdsToday = useMemo(
    () => new Set(completions.map((c) => c.campaignId)),
    [completions]
  );

  const handleCompleteAd = async (campaign: AdCampaignItem) => {
    if (!profile) return;
    await claimAdCampaignReward(profile, campaign);
    setActiveAd(null);
    await refreshAll();
    showToast(`تمت إضافة +${formatPoints(campaign.rewardPoints)} نقطة إلى رصيدك.`);
  };

  const handleClaimDailyBonus = async () => {
    if (!profile) return;
    setClaimingDaily(true);
    try {
      const bonus = await claimDailyBonus(profile);
      await refreshAll();
      showToast(`تم استلام مكافأة الدخول اليومي (+${formatPoints(bonus)} نقطة).`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'تعذر استلام مكافأة اليوم.');
    } finally {
      setClaimingDaily(false);
    }
  };

  const handleWithdrawal = async (params: {
    method: WithdrawalMethod;
    accountDetails: string;
    points: number;
  }) => {
    if (!profile) return;
    await createWithdrawalRequest(profile, params);
    await refreshAll();
  };

  const handleCreateAdvertiserCampaign = async (params: {
    brandName: string;
    headline: string;
    targetUrl: string;
    format: AdFormat;
    budgetUsd: number;
    estimatedViews: number;
  }) => {
    if (!user) return;
    await createAdvertiserCampaign(user.uid, params);
    await refreshAll();
  };

  const handleDeleteAdvertiserCampaign = async (campaignId: string) => {
    if (!user) return;
    await deleteAdvertiserCampaign(user.uid, campaignId);
    await refreshAll();
    showToast('تم حذف الحملة الإعلانية.');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F6F7F8] flex items-center justify-center">
        <p className="text-sm text-slate-600">جاري التحقق من الحساب...</p>
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <LandingView
        onSignIn={() => void signInWithGoogle()}
        authBusy={authBusy}
        authError={authError}
      />
    );
  }

  const currentNav = NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];

  const handleNavClick = (tab: ActiveTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F6F7F8] text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-white border-l border-slate-200 sticky top-0 h-screen">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <span className="text-xl font-bold tracking-tight text-slate-900">مكاسب</span>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="px-2">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {profile.displayName}
            </p>
            <p className="text-xs text-slate-500 truncate" dir="ltr">
              {profile.email}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw] bg-white h-full flex flex-col border-l border-slate-200">
            <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="text-lg font-bold text-slate-900">مكاسب</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900"
                aria-label="إغلاق القائمة"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg ${
                      active
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => void signOut()}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>تسجيل الخروج</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (<= 15% mobile height) */}
        <header className="sticky top-0 z-20 h-14 lg:h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg"
              aria-label="فتح القائمة"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base lg:text-lg font-bold text-slate-900 truncate">
              {currentNav.label}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('wallet')}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-mono tabular-nums font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <span>{formatUsd(pointsToUsd(profile.pointsBalance))}</span>
            <span aria-hidden="true" className="text-emerald-600">
              ·
            </span>
            <span>{formatPoints(profile.pointsBalance)} ن</span>
          </button>
        </header>

        {/* Feedback Toast */}
        {toast && (
          <div
            role="status"
            className="fixed bottom-5 left-5 z-40 px-4 py-3 bg-slate-900 text-white text-sm rounded-lg shadow-lg border border-slate-800 max-w-sm"
          >
            {toast}
          </div>
        )}

        {/* Active View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {activeTab === 'overview' && (
            <OverviewSection
              profile={profile}
              transactions={transactions}
              completedTodayCount={completedCampaignIdsToday.size}
              totalDailyAds={AD_CAMPAIGNS.length}
              loadingData={loadingData}
              onClaimDailyBonus={handleClaimDailyBonus}
              claimingDaily={claimingDaily}
              onNavigate={setActiveTab}
            />
          )}

          {(activeTab === 'ads' || activeTab === 'offers') && (
            <AdsCatalogSection
              mode={activeTab}
              campaigns={AD_CAMPAIGNS}
              completedCampaignIdsToday={completedCampaignIdsToday}
              onSelectCampaign={setActiveAd}
            />
          )}

          {activeTab === 'wallet' && (
            <WalletSection
              profile={profile}
              withdrawals={withdrawals}
              transactions={transactions}
              onSubmitWithdrawal={handleWithdrawal}
            />
          )}

          {activeTab === 'referrals' && <ReferralsSection profile={profile} />}

          {activeTab === 'advertise' && (
            <AdvertiseSection
              campaigns={advertiserCampaigns}
              onCreateCampaign={handleCreateAdvertiserCampaign}
              onDeleteCampaign={handleDeleteAdvertiserCampaign}
            />
          )}
        </main>
      </div>

      <AdPlayerModal
        campaign={activeAd}
        onClose={() => setActiveAd(null)}
        onComplete={handleCompleteAd}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <DashboardShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
