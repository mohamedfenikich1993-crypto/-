import { Timestamp } from 'firebase/firestore';

export type TransactionType =
  | 'ad_video'
  | 'ad_banner'
  | 'offer'
  | 'daily_bonus'
  | 'referral'
  | 'withdrawal';

export type WithdrawalMethod =
  | 'paypal'
  | 'vodafone_cash'
  | 'bank_transfer'
  | 'usdt_trc20';

export type WithdrawalStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'rejected';

export type AdFormat =
  | 'video_15s'
  | 'video_30s'
  | 'banner_visit'
  | 'survey_offer';

export type CampaignStatus = 'under_review' | 'active' | 'paused';

export type ActiveTab =
  | 'overview'
  | 'ads'
  | 'offers'
  | 'wallet'
  | 'referrals'
  | 'advertise';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  pointsBalance: number;
  totalEarnedPoints: number;
  totalAdsWatched: number;
  streakDays: number;
  lastDailyClaimDate: string;
  referralCode: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface TransactionRecord {
  id: string;
  userId: string;
  type: TransactionType;
  title: string;
  points: number;
  amountUsd: number;
  campaignId: string;
  createdAt?: Timestamp | null;
}

export interface AdCompletionRecord {
  id: string;
  userId: string;
  campaignId: string;
  dateKey: string;
  rewardPoints: number;
  createdAt?: Timestamp | null;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  method: WithdrawalMethod;
  accountDetails: string;
  points: number;
  amountUsd: number;
  status: WithdrawalStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AdvertiserCampaign {
  id: string;
  userId: string;
  brandName: string;
  headline: string;
  targetUrl: string;
  format: AdFormat;
  budgetUsd: number;
  estimatedViews: number;
  status: CampaignStatus;
  createdAt?: Timestamp | null;
}

export interface AdCampaignItem {
  id: string;
  sponsor: string;
  title: string;
  description: string;
  category: 'تقنية' | 'أسلوب حياة' | 'سفر' | 'مالية' | 'تسوق';
  type: 'ad_video' | 'ad_banner' | 'offer';
  durationSeconds: number;
  rewardPoints: number;
  imageUrl?: string;
  accentColor: string;
  actionLabel: string;
  question?: {
    prompt: string;
    options: string[];
    correctIndex: number;
  };
}

export const POINTS_PER_USD = 1000;
export const MIN_WITHDRAWAL_POINTS = 1000;
export const DAILY_BONUS_BASE = 25;
export const DAILY_BONUS_STEP = 10;
export const DAILY_BONUS_MAX = 150;

export function pointsToUsd(points: number): number {
  return Number((points / POINTS_PER_USD).toFixed(3));
}

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatPoints(points: number): string {
  return points.toLocaleString('en-US');
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function buildSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}
