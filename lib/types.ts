export type CampaignStatus = "queued" | "running" | "complete" | "partial" | "failed";
export type ReportStatus = "queued" | "running" | "complete" | "partial" | "failed";
export type AiStatus = "complete" | "not_configured" | "failed";
export type ProviderStatus = "complete" | "not_configured" | "no_data" | "failed" | "skipped";

export interface ProviderResultStatus {
  status: ProviderStatus;
  error: string | null;
}

export interface KeywordMetric {
  keyword: string;
  searchVolume: number | null;
  cpc: number | null;
  competition: number | null;
  position: number | null;
  url: string | null;
  estimatedTraffic: number | null;
  trafficSharePercent: number | null;
}

export interface CompetitorMetric {
  domain: string;
  keywordIntersections: number | null;
  organicKeywords: number | null;
  averagePosition: number | null;
  organicTrafficEstimate: number | null;
}

export interface DomainSearchMetrics {
  estimatedMonthlyTraffic: number | null;
  rankingKeywords: number | null;
  estimatedTrafficCost: number | null;
}

export interface DomainTrendPoint {
  year: number;
  month: number;
  organicTraffic: number | null;
  paidTraffic: number | null;
  organicKeywords: number | null;
  paidKeywords: number | null;
}

export interface BacklinkRecord {
  referringDomain: string;
  referringUrl: string;
  targetUrl: string;
  referringPageTitle: string | null;
  anchor: string | null;
  linkType: string | null;
  dofollow: boolean | null;
  referringIp: string | null;
  country: string | null;
}

export interface BacklinkAnchor {
  anchor: string;
  backlinks: number | null;
  referringDomains: number | null;
  spamScore: number | null;
}

export interface ReferringDomain {
  domain: string;
  backlinks: number | null;
  rank: number | null;
  spamScore: number | null;
  referringIps: number | null;
  country: string | null;
}

export interface IndexedPage {
  url: string;
  title: string | null;
  backlinks: number | null;
  referringDomains: number | null;
  rank: number | null;
}

export interface BacklinkMetrics {
  backlinks: number | null;
  referringDomains: number | null;
  referringMainDomains: number | null;
  referringIps: number | null;
  domainRank: number | null;
  spamScore: number | null;
  followLinks: number | null;
  nofollowLinks: number | null;
  linkTypes: Record<string, number>;
}

export interface DevicePerformance {
  strategy: "mobile" | "desktop";
  performanceScore: number | null;
  firstContentfulPaintMs: number | null;
  largestContentfulPaintMs: number | null;
  totalBlockingTimeMs: number | null;
  cumulativeLayoutShift: number | null;
  fieldData: {
    source: "page" | "origin" | null;
    largestContentfulPaintMs: number | null;
    cumulativeLayoutShift: number | null;
    interactionToNextPaintMs: number | null;
  };
  opportunities: Array<{
    id: string;
    title: string;
    description: string;
    savingsMs: number | null;
    savingsBytes: number | null;
  }>;
  speedIndexMs: number | null;
  fieldDataAvailable: boolean;
}

export interface SeoDatasets {
  status: ProviderResultStatus;
  location: string;
  language: string;
  seedKeyword: string;
  rankedKeywords: KeywordMetric[];
  keywordIdeas: KeywordMetric[];
  competitors: CompetitorMetric[];
  backlinks: BacklinkMetrics | null;
  organicOverview: DomainSearchMetrics;
  paidOverview: DomainSearchMetrics;
  historicalTraffic: DomainTrendPoint[];
  keywordPositionDistribution: Array<{ range: string; count: number }>;
  topBacklinks: BacklinkRecord[];
  topAnchors: BacklinkAnchor[];
  topReferringDomains: ReferringDomain[];
  topIndexedPages: IndexedPage[];
  unavailableSemrushSections: string[];
}

export interface PerformanceDatasets {
  status: ProviderResultStatus;
  mobile: DevicePerformance | null;
  desktop: DevicePerformance | null;
}

export interface Campaign {
  id: string;
  name: string;
  industry: string;
  location: string;
  requestedLeads: number;
  auditDepth: "standard" | "deep";
  includeSeoData: boolean;
  includePageSpeed: boolean;
  pageLimit: number;
  concurrency: number;
  status: CampaignStatus;
  totalLeads: number;
  eligibleLeads: number;
  completedReports: number;
  failedReports: number;
  createdAt: string;
  error: string | null;
}

export interface Lead {
  id: string;
  campaignId: string;
  name: string;
  address: string | null;
  website: string | null;
  phone: string | null;
  rating: number | null;
  status: string;
  verifiedWebsite: boolean;
}

export interface AuditFinding {
  id: string;
  category: string;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  affectedUrls: string[];
  evidence: string;
  whyItMatters: string;
  recommendation: string;
}

export interface CategoryScore {
  category: string;
  score: number;
}

export interface AuditEvidence {
  pagesAudited: number;
  pageLimit: number;
  auditDepth: "standard" | "deep";
  auditDate: string;
  dataSources: string[];
  seoDatasets: SeoDatasets;
  performance: PerformanceDatasets;
  scoringChecks: string[];
  limitations: string[];
  crawlFailures: Array<{ url: string; error: string }>;
  avgResponseMs: number;
  homepageBytes: number;
}

export interface LeadQualification {
  score: number;
  priority: "high" | "promising" | "low";
  needScore: number;
  opportunityScore: number;
  needSignals: string[];
  opportunitySignals: string[];
  limitations: string[];
}

export interface RoadmapItem {
  timeframe: "0-30 days" | "31-60 days" | "61-90 days";
  title: string;
  steps: string[];
  supportingFindingIds: string[];
}

export interface SeoReport {
  id: string;
  campaignId: string;
  leadId: string;
  companyName: string;
  website: string;
  auditDate: string;
  score: number;
  categoryScores: CategoryScore[];
  findings: AuditFinding[];
  executiveSummary: string;
  aiStatus: AiStatus;
  aiError: string | null;
  aiInsights: string[];
  qualification: LeadQualification;
  roadmap: RoadmapItem[];
  evidence: AuditEvidence;
}

export type CrmPipelineStatus = "new" | "contacted" | "meeting" | "proposal" | "won" | "lost";
export type CrmActivityType = "call" | "email" | "meeting" | "proposal" | "note";

export interface CrmActivity {
  id: string;
  type: CrmActivityType;
  subject: string;
  body: string;
  occurredAt: string;
}

export interface CrmProspect {
  leadId: string;
  companyName: string;
  website: string | null;
  phone: string | null;
  address: string | null;
  campaignId: string;
  campaignName: string;
  industry: string;
  reportStatus: ReportStatus | null;
  score: number | null;
  pipelineStatus: CrmPipelineStatus;
  contactName: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  notes: string;
  dealValue: number | null;
  nextFollowUpAt: string | null;
  outcome: string | null;
  wonAt: string | null;
  lostAt: string | null;
  activities: CrmActivity[];
  updatedAt: string;
}

export type OutreachEventType = "delivered" | "bounced" | "replied" | "positive_reply" | "meeting" | "qualified" | "won";
export type OutreachChannel = "email" | "linkedin" | "phone" | "meeting" | "other";

export interface OutreachEvent {
  id: string;
  lead_id: string;
  campaign_id: string;
  event_type: OutreachEventType;
  channel: OutreachChannel;
  occurred_at: string;
  note: string;
  company_name: string;
  campaign_name: string;
}

export interface OutreachCampaignMetrics {
  id: string;
  name: string;
  industry: string;
  location: string;
  createdAt: string;
  prospects: number;
  delivered: number;
  bounced: number;
  replies: number;
  positiveReplies: number;
  meetings: number;
  qualified: number;
  won: number;
  revenue: number;
}

export interface SeoClientTask { id:string; title:string; description:string; category:string; priority:string; status:string; assignee:string|null; dueDate:string|null; completedAt:string|null; createdAt:string; updatedAt:string }
export interface SeoClientKeyword { id:string; keyword:string; targetUrl:string|null; location:string; bestPosition:number|null; previousPosition:number|null; currentPosition:number|null; searchVolume:number|null; trackedAt:string|null; updatedAt:string }
export interface SeoClientReport { id:string; period:string; title:string; summary:string; highlights:string[]; tasksCompleted:number; createdAt:string }
export interface SeoClientWorkspace { id:string; leadId:string; name:string; companyName:string; website:string|null; goals:string[]; primaryContact:string|null; status:string; pipelineStatus:string|null; createdAt:string; updatedAt:string; tasks:SeoClientTask[]; keywords:SeoClientKeyword[]; reports:SeoClientReport[] }
export interface ClientWorkspaceData { clients:SeoClientWorkspace[]; wonProspects:Array<{lead_id:string;name:string;website:string|null}> }

export type SeoAutomationStatus = "draft" | "pending_approval" | "approved" | "rejected" | "publishing" | "published" | "verification_failed";
export type SeoAutomationVerificationStatus = "pending" | "verified" | "failed";

export interface SeoAutomationHistory {
  id: string;
  action: string;
  actor: string;
  status: string;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface SeoAutomationChange {
  id: string;
  clientId: string;
  taskId: string | null;
  title: string;
  category: string;
  risk: "low" | "medium" | "high";
  targetUrl: string;
  changeField: string;
  currentValue: string;
  proposedValue: string;
  preview: string;
  status: SeoAutomationStatus;
  approvalRequired: boolean;
  approvedAt: string | null;
  publishedAt: string | null;
  cmsProvider: "manual" | "webhook";
  cmsExternalId: string | null;
  verificationStatus: SeoAutomationVerificationStatus;
  verificationResult: string | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
  history: SeoAutomationHistory[];
}

export interface AgencyPlatformData {
  agency: { id:string; name:string; slug:string; logoUrl:string|null; primaryColor:string; supportEmail:string|null; plan:string; status:string; campaignLimit:number; clientLimit:number; memberLimit:number; automationLimit:number; billingStatus:string; billingPeriodEndsAt:string|null };
  members: Array<{ id:string; name:string; email:string; role:string; status:string; lastActiveAt:string|null; createdAt:string }>;
  usage: { period:string; campaignsUsed:number; clientsUsed:number; automationsUsed:number; membersUsed:number };
  auditLogs: Array<{ id:string; actor:string; action:string; entityType:string; entityId:string|null; details:Record<string,unknown>; createdAt:string }>;
  billingEvents: Array<{ id:string; provider:string; providerEventId:string|null; eventType:string; amountCents:number; currency:string; status:string; occurredAt:string }>;
}

export interface SeoAutomationData {
  clients: Array<{ id: string; name: string; companyName: string; website: string | null }>;
  changes: SeoAutomationChange[];
  configuredWebhook: boolean;
}

export interface OutreachAnalytics {
  totals: {
    prospects: number;
    delivered: number;
    bounced: number;
    replies: number;
    positiveReplies: number;
    meetings: number;
    qualified: number;
    won: number;
    revenue: number;
  };
  campaigns: OutreachCampaignMetrics[];
  events: OutreachEvent[];
}

export interface ReportSummary {
  id: string;
  campaignId: string;
  leadId: string;
  companyName: string;
  website: string;
  industry: string;
  status: ReportStatus;
  score: number | null;
  criticalCount: number;
  severityCounts: Record<AuditFinding["severity"], number>;
  qualification: LeadQualification | null;
  aiStatus: AiStatus;
  auditDate: string | null;
  campaignName: string;
}
