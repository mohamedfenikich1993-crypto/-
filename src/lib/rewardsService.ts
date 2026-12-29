import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './errors';
import {
  AdCampaignItem,
  AdCompletionRecord,
  AdFormat,
  AdvertiserCampaign,
  buildSafeId,
  DAILY_BONUS_BASE,
  DAILY_BONUS_MAX,
  DAILY_BONUS_STEP,
  getTodayDateKey,
  getYesterdayDateKey,
  POINTS_PER_USD,
  pointsToUsd,
  TransactionRecord,
  UserProfile,
  WithdrawalMethod,
  WithdrawalRequest,
} from '../types';

function makeReferralCode(uid: string): string {
  const clean = uid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) || 'USER01';
  return `MKS-${clean}`;
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }

    const displayName = (user.displayName?.trim() || 'مستخدم مكاسب').slice(0, 80);
    const email = (user.email?.trim() || '').slice(0, 160);
    const photoURL = (user.photoURL?.trim() || '').slice(0, 500);
    const referralCode = makeReferralCode(user.uid);

    const initialData = {
      uid: user.uid,
      displayName,
      email,
      photoURL,
      pointsBalance: 0,
      totalEarnedPoints: 0,
      totalAdsWatched: 0,
      streakDays: 0,
      lastDailyClaimDate: '',
      referralCode,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, initialData);
    const createdSnap = await getDoc(ref);
    if (createdSnap.exists()) {
      return createdSnap.data() as UserProfile;
    }

    return {
      ...initialData,
      createdAt: null,
      updatedAt: null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadDashboardData(uid: string): Promise<{
  transactions: TransactionRecord[];
  completions: AdCompletionRecord[];
  withdrawals: WithdrawalRequest[];
  advertiserCampaigns: AdvertiserCampaign[];
}> {
  const today = getTodayDateKey();

  const txPath = `users/${uid}/transactions`;
  const compPath = `users/${uid}/completions`;
  const wdPath = `users/${uid}/withdrawals`;
  const campPath = `users/${uid}/advertiser_campaigns`;

  const [txSnap, compSnap, wdSnap, campSnap] = await Promise.all([
    getDocs(
      query(
        collection(db, txPath),
        where('userId', '==', uid),
        orderBy('createdAt', 'desc'),
        limit(40)
      )
    ).catch((error) => handleFirestoreError(error, OperationType.LIST, txPath)),
    getDocs(
      query(
        collection(db, compPath),
        where('userId', '==', uid),
        where('dateKey', '==', today),
        limit(50)
      )
    ).catch((error) => handleFirestoreError(error, OperationType.LIST, compPath)),
    getDocs(
      query(
        collection(db, wdPath),
        where('userId', '==', uid),
        orderBy('createdAt', 'desc'),
        limit(25)
      )
    ).catch((error) => handleFirestoreError(error, OperationType.LIST, wdPath)),
    getDocs(
      query(
        collection(db, campPath),
        where('userId', '==', uid),
        orderBy('createdAt', 'desc'),
        limit(25)
      )
    ).catch((error) => handleFirestoreError(error, OperationType.LIST, campPath)),
  ]);

  return {
    transactions: txSnap.docs.map((d) => d.data() as TransactionRecord),
    completions: compSnap.docs.map((d) => d.data() as AdCompletionRecord),
    withdrawals: wdSnap.docs.map((d) => d.data() as WithdrawalRequest),
    advertiserCampaigns: campSnap.docs.map((d) => d.data() as AdvertiserCampaign),
  };
}

export async function claimAdCampaignReward(
  profile: UserProfile,
  campaign: AdCampaignItem
): Promise<void> {
  const uid = profile.uid;
  const dateKey = getTodayDateKey();
  const completionId = `${campaign.id}_${dateKey}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const txId = buildSafeId('tx_ad');
  const reward = Math.max(1, Math.min(500, Math.round(campaign.rewardPoints)));

  const userRef = doc(db, 'users', uid);
  const completionRef = doc(db, `users/${uid}/completions`, completionId);
  const txRef = doc(db, `users/${uid}/transactions`, txId);

  const batch = writeBatch(db);
  batch.update(userRef, {
    pointsBalance: profile.pointsBalance + reward,
    totalEarnedPoints: profile.totalEarnedPoints + reward,
    totalAdsWatched: profile.totalAdsWatched + 1,
    updatedAt: serverTimestamp(),
  });
  batch.set(completionRef, {
    id: completionId,
    userId: uid,
    campaignId: campaign.id,
    dateKey,
    rewardPoints: reward,
    createdAt: serverTimestamp(),
  });
  batch.set(txRef, {
    id: txId,
    userId: uid,
    type: campaign.type,
    title: campaign.title.slice(0, 120),
    points: reward,
    amountUsd: pointsToUsd(reward),
    campaignId: campaign.id,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/completions/${completionId}`);
  }
}

export function computeDailyBonus(profile: UserProfile): {
  canClaim: boolean;
  nextStreak: number;
  bonusPoints: number;
} {
  const today = getTodayDateKey();
  if (profile.lastDailyClaimDate === today) {
    return {
      canClaim: false,
      nextStreak: profile.streakDays,
      bonusPoints: 0,
    };
  }
  const yesterday = getYesterdayDateKey();
  const nextStreak =
    profile.lastDailyClaimDate === yesterday ? profile.streakDays + 1 : 1;
  const bonusPoints = Math.min(
    DAILY_BONUS_MAX,
    DAILY_BONUS_BASE + (nextStreak - 1) * DAILY_BONUS_STEP
  );
  return {
    canClaim: true,
    nextStreak,
    bonusPoints,
  };
}

export async function claimDailyBonus(profile: UserProfile): Promise<number> {
  const uid = profile.uid;
  const today = getTodayDateKey();
  const { canClaim, nextStreak, bonusPoints } = computeDailyBonus(profile);
  if (!canClaim) {
    throw new Error('تم استلام مكافأة اليوم مسبقاً.');
  }

  const txId = buildSafeId('tx_daily');
  const userRef = doc(db, 'users', uid);
  const txRef = doc(db, `users/${uid}/transactions`, txId);

  const batch = writeBatch(db);
  batch.update(userRef, {
    pointsBalance: profile.pointsBalance + bonusPoints,
    totalEarnedPoints: profile.totalEarnedPoints + bonusPoints,
    streakDays: nextStreak,
    lastDailyClaimDate: today,
    updatedAt: serverTimestamp(),
  });
  batch.set(txRef, {
    id: txId,
    userId: uid,
    type: 'daily_bonus',
    title: `مكافأة الدخول اليومي (يوم ${nextStreak})`,
    points: bonusPoints,
    amountUsd: pointsToUsd(bonusPoints),
    campaignId: `daily_${today}`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return bonusPoints;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/transactions/${txId}`);
  }
}

export async function createWithdrawalRequest(
  profile: UserProfile,
  params: {
    method: WithdrawalMethod;
    accountDetails: string;
    points: number;
  }
): Promise<void> {
  const uid = profile.uid;
  const safePoints = Math.round(params.points);
  const cleanAccount = params.accountDetails.trim().slice(0, 160);

  if (safePoints < POINTS_PER_USD) {
    throw new Error('الحد الأدنى للسحب هو 1,000 نقطة (1.00 دولار).');
  }
  if (safePoints > profile.pointsBalance) {
    throw new Error('رصيدك الحالي غير كافٍ لإتمام هذا الطلب.');
  }
  if (cleanAccount.length < 4) {
    throw new Error('يرجى إدخال بيانات حساب استلام صحيحة.');
  }

  const withdrawalId = buildSafeId('wd');
  const txId = buildSafeId('tx_wd');
  const amountUsd = pointsToUsd(safePoints);

  const userRef = doc(db, 'users', uid);
  const wdRef = doc(db, `users/${uid}/withdrawals`, withdrawalId);
  const txRef = doc(db, `users/${uid}/transactions`, txId);

  const methodNames: Record<WithdrawalMethod, string> = {
    paypal: 'PayPal',
    vodafone_cash: 'المحفظة المحلية',
    bank_transfer: 'تحويل بنكي',
    usdt_trc20: 'USDT TRC20',
  };

  const batch = writeBatch(db);
  batch.update(userRef, {
    pointsBalance: profile.pointsBalance - safePoints,
    updatedAt: serverTimestamp(),
  });
  batch.set(wdRef, {
    id: withdrawalId,
    userId: uid,
    method: params.method,
    accountDetails: cleanAccount,
    points: safePoints,
    amountUsd,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(txRef, {
    id: txId,
    userId: uid,
    type: 'withdrawal',
    title: `طلب سحب عبر ${methodNames[params.method]}`,
    points: -safePoints,
    amountUsd: -amountUsd,
    campaignId: withdrawalId,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/withdrawals/${withdrawalId}`);
  }
}

export async function createAdvertiserCampaign(
  uid: string,
  params: {
    brandName: string;
    headline: string;
    targetUrl: string;
    format: AdFormat;
    budgetUsd: number;
    estimatedViews: number;
  }
): Promise<void> {
  const brandName = params.brandName.trim().slice(0, 80);
  const headline = params.headline.trim().slice(0, 120);
  const targetUrl = params.targetUrl.trim().slice(0, 300);

  if (brandName.length < 2) {
    throw new Error('يرجى كتابة اسم العلامة التجارية (حرفان على الأقل).');
  }
  if (headline.length < 4) {
    throw new Error('يرجى كتابة عنوان واضح للإعلان.');
  }
  if (!/^https:\/\/.+/.test(targetUrl)) {
    throw new Error('يجب أن يبدأ رابط الحملة بـ https://');
  }
  if (params.budgetUsd < 10 || params.budgetUsd > 50000) {
    throw new Error('الميزانية يجب أن تكون بين 10 و 50,000 دولار.');
  }

  const campaignId = buildSafeId('adv');
  const ref = doc(db, `users/${uid}/advertiser_campaigns`, campaignId);

  try {
    await setDoc(ref, {
      id: campaignId,
      userId: uid,
      brandName,
      headline,
      targetUrl,
      format: params.format,
      budgetUsd: Number(params.budgetUsd),
      estimatedViews: Math.max(100, Math.round(params.estimatedViews)),
      status: 'under_review',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${uid}/advertiser_campaigns/${campaignId}`);
  }
}

export async function deleteAdvertiserCampaign(
  uid: string,
  campaignId: string
): Promise<void> {
  const path = `users/${uid}/advertiser_campaigns/${campaignId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateDisplayName(uid: string, displayName: string): Promise<void> {
  const clean = displayName.trim().slice(0, 80);
  if (clean.length < 1) return;
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, path), {
      displayName: clean,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
