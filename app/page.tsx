"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { OrganizationSwitcher, UserButton } from "@clerk/nextjs";
import {
  Activity, ArrowDownToLine, ArrowUpRight, BarChart3, Building2, Check, ChevronDown, Copy,
  CircleAlert, Clock3, FileCheck2, FileText, Gauge, Globe2, LoaderCircle, Mail, MessageSquare,
  Plus, Search, Send, Settings2, ShieldCheck, Sparkles, Target, Users, CalendarDays, Handshake, ChartNoAxesCombined, BriefcaseBusiness, Bot,
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";
import { Alert, Badge, Button, Form, FormFeedback, FormGroup, Input, Label, Modal, ModalBody, ModalFooter, ModalHeader, Progress, Spinner, Table } from "reactstrap";
import type { AgencyPlatformData, Campaign, ClientWorkspaceData, CrmProspect, LeadQualification, OutreachAnalytics, ReportSummary, SeoAutomationData, SeoReport } from "@/lib/types";
import { createOutreachDrafts, rankOutreachFindings, type OutreachDrafts, type OutreachDraftField } from "../lib/outreach";

type View = "overview" | "campaigns" | "qualification" | "outreach" | "crm" | "analytics" | "keywords" | "clients" | "automation" | "agency" | "reports";
type ProviderStatus = { leadDiscovery: boolean; dataForSeo: boolean; pageSpeed: boolean; ai: boolean };

const NAVIGATION: Array<{ id: View; label: string; icon: typeof Activity }> = [
  { id: "overview", label: "Overview", icon: BarChart3 },
  { id: "campaigns", label: "Campaigns", icon: Target },
  { id: "qualification", label: "Lead qualification", icon: ShieldCheck },
  { id: "outreach", label: "Personalized outreach", icon: Send },
  { id: "crm", label: "Sales CRM", icon: Handshake },
  { id: "analytics", label: "Outreach analytics", icon: ChartNoAxesCombined },
  { id: "keywords", label: "Keyword research", icon: Search },
  { id: "clients", label: "Client SEO", icon: BriefcaseBusiness },
  { id: "automation", label: "SEO automation", icon: Bot },
  { id: "agency", label: "Agency admin", icon: Building2 },
  { id: "reports", label: "SEO reports", icon: FileText },
];
const scoreColor = (score: number | null) => score === null ? "neutral" : score >= 80 ? "good" : score >= 55 ? "watch" : "poor";
const statusLabel = (status: string) => status.replace("_", " ");
const formatDate = (value: string | null) => value ? new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "—";

export default function Home() {
  const [view, setView] = useState<View>("overview");
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [reports, setReports] = useState<ReportSummary[]>([]);
  const [crmProspects, setCrmProspects] = useState<CrmProspect[]>([]);
  const [outreachAnalytics, setOutreachAnalytics] = useState<OutreachAnalytics | null>(null);
  const [clientData, setClientData] = useState<ClientWorkspaceData | null>(null);
  const [automationData, setAutomationData] = useState<SeoAutomationData | null>(null);
  const [agencyData, setAgencyData] = useState<AgencyPlatformData | null>(null);
  const [keywordData, setKeywordData] = useState<{ configured: boolean; source: string; lists: Array<any>; recentJobs: Array<any> } | null>(null);
  const [keywordOverview, setKeywordOverview] = useState<any>(null);
  const [keywordIdeas, setKeywordIdeas] = useState<any[]>([]);
  const [keywordGap, setKeywordGap] = useState<any>(null);
  const [keywordTab, setKeywordTab] = useState<"overview" | "ideas" | "gap" | "lists">("overview");
  const [keywordQuery, setKeywordQuery] = useState("");
  const [seedKeywords, setSeedKeywords] = useState("");
  const [keywordMarket, setKeywordMarket] = useState("United States");
  const [gapDomain, setGapDomain] = useState("");
  const [gapCompetitors, setGapCompetitors] = useState("");
  const [newKeywordList, setNewKeywordList] = useState("");
  const [agencyForm, setAgencyForm] = useState({ name: "", slug: "", logoUrl: "", primaryColor: "#247d70", supportEmail: "" });
  const [memberForm, setMemberForm] = useState({ name: "", email: "", role: "member" });
  const [selectedAutomationClientId, setSelectedAutomationClientId] = useState("");
  const [automationModal, setAutomationModal] = useState(false);
  const [automationForm, setAutomationForm] = useState({ title: "", category: "on-page", risk: "medium", targetUrl: "", changeField: "title", currentValue: "", proposedValue: "" });
  const [selectedClientId, setSelectedClientId] = useState("");
  const [clientModal, setClientModal] = useState<"create" | "task" | "keyword" | "report" | null>(null);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [analyticsForm, setAnalyticsForm] = useState({ leadId: "", eventType: "delivered", channel: "email", occurredAt: "", note: "" });
  const [clientForm, setClientForm] = useState({ leadId: "", website: "", goals: "", primaryContact: "" });
  const [taskForm, setTaskForm] = useState({ title: "", description: "", category: "on-page", priority: "medium", status: "todo", assignee: "", dueDate: "" });
  const [keywordForm, setKeywordForm] = useState({ keyword: "", targetUrl: "", location: "", currentPosition: "", searchVolume: "" });
  const [reportForm, setReportForm] = useState({ period: "", title: "", summary: "", highlights: "" });
  const [crmSearch, setCrmSearch] = useState("");
  const [crmStatusFilter, setCrmStatusFilter] = useState("all");
  const [selectedCrmLeadId, setSelectedCrmLeadId] = useState("");
  const [crmOpen, setCrmOpen] = useState(false);
  const [crmDraft, setCrmDraft] = useState({ contactName: "", contactEmail: "", contactPhone: "", notes: "", pipelineStatus: "new", dealValue: "", nextFollowUpAt: "", outcome: "" });
  const [crmActivity, setCrmActivity] = useState({ type: "call", subject: "", body: "", occurredAt: "" });
  const [providerStatus, setProviderStatus] = useState<ProviderStatus>({ leadDiscovery: false, dataForSeo: false, pageSpeed: false, ai: false });
  const [campaignOpen, setCampaignOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [campaignFilter, setCampaignFilter] = useState("all");
  const [scoreFilter, setScoreFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [qualificationSearch, setQualificationSearch] = useState("");
  const [qualificationCampaignFilter, setQualificationCampaignFilter] = useState("all");
  const [qualificationPriorityFilter, setQualificationPriorityFilter] = useState("all");
  const [selectedOutreachId, setSelectedOutreachId] = useState("");
  const [outreachReport, setOutreachReport] = useState<SeoReport | null>(null);
  const [outreachDrafts, setOutreachDrafts] = useState<OutreachDrafts | null>(null);
  const [outreachLoading, setOutreachLoading] = useState(false);
  const [outreachError, setOutreachError] = useState("");
  const [outreachCopyNotice, setOutreachCopyNotice] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedReports, setSelectedReports] = useState<string[]>([]);
  const [form, setForm] = useState({ industry: "", location: "", requestedLeads: 25, minRating: 0, auditDepth: "standard" as "standard" | "deep", includeSeoData: true, includePageSpeed: true, pageLimit: 5, concurrency: 2 });

  const load = useCallback(async () => {
    try {
      const [campaignResponse, reportResponse, statusResponse, crmResponse, analyticsResponse, clientsResponse, automationResponse, agencyResponse, keywordsResponse] = await Promise.all([
        fetch("/api/campaigns", { cache: "no-store" }),
        fetch("/api/reports", { cache: "no-store" }),
        fetch("/api/status", { cache: "no-store" }),
        fetch("/api/crm", { cache: "no-store" }),
        fetch("/api/analytics", { cache: "no-store" }),
        fetch("/api/clients", { cache: "no-store" }),
        fetch("/api/automation", { cache: "no-store" }),
        fetch("/api/agency", { cache: "no-store" }),
        fetch("/api/keywords", { cache: "no-store" }),
      ]);
      if (!campaignResponse.ok || !reportResponse.ok || !statusResponse.ok || !crmResponse.ok || !analyticsResponse.ok || !clientsResponse.ok || !automationResponse.ok || !agencyResponse.ok || !keywordsResponse.ok) throw new Error("Unable to load workspace data.");
      const [campaignData, reportData, statusData, crmData, analyticsData, clientsData, automationData, agencyData, keywordData] = await Promise.all([campaignResponse.json(), reportResponse.json(), statusResponse.json(), crmResponse.json(), analyticsResponse.json(), clientsResponse.json(), automationResponse.json(), agencyResponse.json(), keywordsResponse.json()]);
      setCampaigns(campaignData);
      setReports(reportData);
      setCrmProspects(crmData);
      setOutreachAnalytics(analyticsData);
      setClientData(clientsData);
      setAutomationData(automationData);
      setAgencyData(agencyData);
      setKeywordData(keywordData);
      setAgencyForm((current) => current.name ? current : { name: agencyData.agency.name, slug: agencyData.agency.slug, logoUrl: agencyData.agency.logoUrl || "", primaryColor: agencyData.agency.primaryColor, supportEmail: agencyData.agency.supportEmail || "" });
      setSelectedClientId((current) => current || clientsData.clients[0]?.id || "");
      setSelectedAutomationClientId((current) => current || automationData.clients[0]?.id || "");
      setProviderStatus(statusData);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load workspace data.");
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 5000);
    return () => window.clearInterval(timer);
  }, [load]);

  const filteredReports = useMemo(() => reports.filter((report) => {
    const matchesSearch = `${report.companyName} ${report.website} ${report.campaignName} ${report.industry}`.toLowerCase().includes(search.toLowerCase());
    const matchesCampaign = campaignFilter === "all" || report.campaignId === campaignFilter;
    const matchesScore = scoreFilter === "all" ||
      (scoreFilter === "0-39" && report.score !== null && report.score < 40) ||
      (scoreFilter === "40-59" && report.score !== null && report.score >= 40 && report.score < 60) ||
      (scoreFilter === "60-79" && report.score !== null && report.score >= 60 && report.score < 80) ||
      (scoreFilter === "80-100" && report.score !== null && report.score >= 80);
    const matchesSeverity = severityFilter === "all" || (report.severityCounts[severityFilter as keyof typeof report.severityCounts] ?? 0) > 0;
    const reportDate = report.auditDate?.slice(0, 10) ?? "";
    const matchesDate = (!dateFrom || reportDate >= dateFrom) && (!dateTo || reportDate <= dateTo);
    const matchesPriority = priorityFilter === "all" || report.qualification?.priority === priorityFilter;
    return matchesSearch && matchesCampaign && matchesScore && matchesSeverity && matchesDate && matchesPriority && (statusFilter === "all" || report.status === statusFilter);
  }).sort((a, b) => (b.qualification?.score ?? -1) - (a.qualification?.score ?? -1)), [reports, search, statusFilter, campaignFilter, scoreFilter, severityFilter, priorityFilter, dateFrom, dateTo]);
  const completed = reports.filter((report) => report.status === "complete" || report.status === "partial");
  const outreachCandidates = useMemo(() => reports
    .filter((report) => (report.status === "complete" || report.status === "partial") &&
      Object.values(report.severityCounts).some((count) => count > 0))
    .sort((a, b) => (b.qualification?.score ?? -1) - (a.qualification?.score ?? -1)),
  [reports]);
  const qualifiedReports = completed.filter((report) => report.qualification !== null);
  const prioritizedLeads = useMemo(() => qualifiedReports
    .filter((report) => {
      const matchesSearch = `${report.companyName} ${report.website} ${report.campaignName} ${report.industry}`.toLowerCase()
        .includes(qualificationSearch.toLowerCase());
      const matchesCampaign = qualificationCampaignFilter === "all" || report.campaignId === qualificationCampaignFilter;
      const matchesPriority = qualificationPriorityFilter === "all" || report.qualification?.priority === qualificationPriorityFilter;
      return matchesSearch && matchesCampaign && matchesPriority;
    })
    .sort((a, b) => (b.qualification?.score ?? -1) - (a.qualification?.score ?? -1)),
  [qualifiedReports, qualificationSearch, qualificationCampaignFilter, qualificationPriorityFilter]);

  useEffect(() => {
    if (!outreachCandidates.length) {
      setSelectedOutreachId("");
      return;
    }
    if (!outreachCandidates.some((report) => report.id === selectedOutreachId)) {
      setSelectedOutreachId(outreachCandidates[0].id);
    }
  }, [outreachCandidates, selectedOutreachId]);

  useEffect(() => {
    if (!selectedOutreachId) {
      setOutreachReport(null);
      setOutreachDrafts(null);
      setOutreachError("");
      return;
    }
    const controller = new AbortController();
    async function loadOutreachReport() {
      setOutreachLoading(true);
      setOutreachReport(null);
      setOutreachDrafts(null);
      setOutreachError("");
      setOutreachCopyNotice("");
      try {
        const response = await fetch(`/api/reports/${selectedOutreachId}`, { cache: "no-store", signal: controller.signal });
        const result: SeoReport | { error?: string } = await response.json();
        if (!response.ok) throw new Error("error" in result && result.error ? result.error : "Unable to load audit evidence for outreach.");
        const report = result as SeoReport;
        const drafts = createOutreachDrafts(report);
        setOutreachReport(report);
        setOutreachDrafts(drafts);
      } catch (loadError) {
        if (loadError instanceof DOMException && loadError.name === "AbortError") return;
        setOutreachError(loadError instanceof Error ? loadError.message : "Unable to load audit evidence for outreach.");
      } finally {
        if (!controller.signal.aborted) setOutreachLoading(false);
      }
    }
    void loadOutreachReport();
    return () => controller.abort();
  }, [selectedOutreachId]);
  const filteredCrmProspects = useMemo(() => crmProspects.filter((prospect) => {
    const matchesSearch = `${prospect.companyName} ${prospect.contactName ?? ""} ${prospect.contactEmail ?? ""} ${prospect.campaignName}`.toLowerCase().includes(crmSearch.toLowerCase());
    return matchesSearch && (crmStatusFilter === "all" || prospect.pipelineStatus === crmStatusFilter);
  }), [crmProspects, crmSearch, crmStatusFilter]);
  const highPriorityLeads = qualifiedReports.filter((report) => report.qualification?.priority === "high").length;
  const promisingLeads = qualifiedReports.filter((report) => report.qualification?.priority === "promising").length;
  const selectedCrmProspect = crmProspects.find((prospect) => prospect.leadId === selectedCrmLeadId) ?? null;
  const selectedClient = clientData?.clients.find((client) => client.id === selectedClientId) ?? null;
  const activeCampaigns = campaigns.filter((campaign) => ["queued", "running"].includes(campaign.status));
  const avgScore = completed.length ? Math.round(completed.reduce((sum, item) => sum + (item.score ?? 0), 0) / completed.length) : 0;
  const scoreDistribution = [
    { range: "0–39", count: completed.filter((item) => (item.score ?? 0) < 40).length },
    { range: "40–59", count: completed.filter((item) => (item.score ?? 0) >= 40 && (item.score ?? 0) < 60).length },
    { range: "60–79", count: completed.filter((item) => (item.score ?? 0) >= 60 && (item.score ?? 0) < 80).length },
    { range: "80–100", count: completed.filter((item) => (item.score ?? 0) >= 80).length },
  ];
  const campaignStatuses = [
    { name: "Complete", value: campaigns.filter((item) => item.status === "complete").length, color: "#178176" },
    { name: "In progress", value: activeCampaigns.length, color: "#4185bb" },
    { name: "Needs attention", value: campaigns.filter((item) => ["failed", "partial"].includes(item.status)).length, color: "#d39836" },
  ];

  async function createCampaign(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/campaigns", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to start the campaign.");
      setCampaignOpen(false);
      setNotice("Campaign queued. Leads and reports will appear as the audit runs.");
      setView("campaigns");
      await load();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to start the campaign.");
    } finally {
      setBusy(false);
    }
  }

  async function downloadSelected() {
    if (selectedReports.length === 0) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/reports/export?ids=${encodeURIComponent(selectedReports.join(","))}`);
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Unable to export selected reports.");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "seo-reports.zip";
      anchor.click();
      URL.revokeObjectURL(url);
      setNotice("Selected reports downloaded.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to export selected reports.");
    } finally {
      setBusy(false);
    }
  }

  function toggleSelected(id: string) {
    setSelectedReports((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function updateOutreachEmail(field: keyof OutreachDraftField, value: string) {
    setOutreachDrafts((current) => current ? { ...current, email: { ...current.email, [field]: value } } : current);
  }

  function updateOutreachLinkedIn(field: "message" | "cta", value: string) {
    setOutreachDrafts((current) => current ? { ...current, linkedin: { ...current.linkedin, [field]: value } } : current);
  }

  function updateOutreachFollowUp(index: number, field: keyof OutreachDraftField, value: string) {
    setOutreachDrafts((current) => current ? {
      ...current,
      followUps: current.followUps.map((followUp, followUpIndex) =>
        followUpIndex === index ? { ...followUp, [field]: value } : followUp),
    } : current);
  }

  async function saveCrm(payload: Record<string, unknown>) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/crm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save CRM update.");
      await load();
      setNotice("CRM prospect updated.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to save CRM update.");
    } finally {
      setBusy(false);
    }
  }

  function openCrmProspect(prospect: CrmProspect) {
    setSelectedCrmLeadId(prospect.leadId);
    setCrmDraft({
      contactName: prospect.contactName ?? "",
      contactEmail: prospect.contactEmail ?? "",
      contactPhone: prospect.contactPhone ?? prospect.phone ?? "",
      notes: prospect.notes,
      pipelineStatus: prospect.pipelineStatus,
      dealValue: prospect.dealValue?.toString() ?? "",
      nextFollowUpAt: prospect.nextFollowUpAt ? prospect.nextFollowUpAt.slice(0, 16) : "",
      outcome: prospect.outcome ?? "",
    });
    setCrmActivity({ type: "call", subject: "", body: "", occurredAt: "" });
    setCrmOpen(true);
  }

  function logCrmActivity() {
    if (!crmActivity.subject.trim()) return;
    void saveCrm({
      leadId: selectedCrmLeadId,
      action: "activity",
      activityType: crmActivity.type,
      activitySubject: crmActivity.subject,
      activityBody: crmActivity.body,
      pipelineStatus: crmDraft.pipelineStatus,
      activityAt: crmActivity.occurredAt ? new Date(crmActivity.occurredAt).toISOString() : undefined,
    }).then(() => setCrmActivity({ type: "call", subject: "", body: "", occurredAt: "" }));
  }

  function saveCrmProspect() {
    void saveCrm({
      leadId: selectedCrmLeadId,
      action: "update",
      pipelineStatus: crmDraft.pipelineStatus,
      contactName: crmDraft.contactName || undefined,
      contactEmail: crmDraft.contactEmail || "",
      contactPhone: crmDraft.contactPhone || undefined,
      notes: crmDraft.notes,
      dealValue: crmDraft.dealValue ? Number(crmDraft.dealValue) : null,
      nextFollowUpAt: crmDraft.nextFollowUpAt ? new Date(crmDraft.nextFollowUpAt).toISOString() : null,
      outcome: crmDraft.outcome || undefined,
    }).then(() => setCrmOpen(false));
  }

  async function saveAnalyticsEvent() {
    if (!analyticsForm.leadId) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/analytics", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: analyticsForm.leadId,
          eventType: analyticsForm.eventType,
          channel: analyticsForm.channel,
          occurredAt: analyticsForm.occurredAt ? new Date(analyticsForm.occurredAt).toISOString() : undefined,
          note: analyticsForm.note,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to record outcome.");
      await load();
      setAnalyticsOpen(false);
      setAnalyticsForm({ leadId: "", eventType: "delivered", channel: "email", occurredAt: "", note: "" });
      setNotice("Outreach outcome recorded.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to record outcome.");
    } finally {
      setBusy(false);
    }
  }

  async function saveClientWorkspace() {
    setBusy(true); setError("");
    try {
      const payload = clientModal === "create"
        ? { action:"createClient", leadId:clientForm.leadId, website:clientForm.website, goals:clientForm.goals.split("\n").map((goal) => goal.trim()).filter(Boolean), primaryContact:clientForm.primaryContact }
        : clientModal === "task"
          ? { action:"task", clientId:selectedClientId, title:taskForm.title, description:taskForm.description, category:taskForm.category, priority:taskForm.priority, status:taskForm.status, assignee:taskForm.assignee, dueDate:taskForm.dueDate || null }
          : clientModal === "keyword"
            ? { action:"keyword", clientId:selectedClientId, keyword:keywordForm.keyword, targetUrl:keywordForm.targetUrl, location:keywordForm.location, currentPosition:keywordForm.currentPosition ? Number(keywordForm.currentPosition) : null, searchVolume:keywordForm.searchVolume ? Number(keywordForm.searchVolume) : null }
            : { action:"report", clientId:selectedClientId, period:reportForm.period, title:reportForm.title, summary:reportForm.summary, highlights:reportForm.highlights.split("\n").map((item) => item.trim()).filter(Boolean) };
      const response=await fetch("/api/clients",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const result=await response.json(); if(!response.ok) throw new Error(result.error || "Unable to save client workspace.");
      await load(); setClientModal(null); setNotice("Client workspace updated.");
    } catch(requestError) { setError(requestError instanceof Error ? requestError.message : "Unable to save client workspace."); }
    finally { setBusy(false); }
  }

  async function saveAutomationChange() {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/automation", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "create", clientId: selectedAutomationClientId, title: automationForm.title, category: automationForm.category, risk: automationForm.risk, targetUrl: automationForm.targetUrl, changeField: automationForm.changeField, currentValue: automationForm.currentValue, proposedValue: automationForm.proposedValue }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error || "Unable to create automation change.");
      await load(); setAutomationModal(false); setAutomationForm({ title: "", category: "on-page", risk: "medium", targetUrl: "", changeField: "title", currentValue: "", proposedValue: "" }); setNotice("SEO change prepared for review.");
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Unable to create automation change."); }
    finally { setBusy(false); }
  }

  async function updateAutomationChange(id: string, action: "approve" | "reject" | "publish" | "verify") {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/automation", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, action, cmsProvider: "manual" }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error || "Unable to update automation change.");
      await load(); setNotice(action === "approve" ? "Change approved." : action === "reject" ? "Change rejected." : action === "publish" ? "Change marked as published." : "Verification completed.");
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Unable to update automation change."); }
    finally { setBusy(false); }
  }

  async function saveAgency(payload: Record<string, unknown>, success: string) {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/agency", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error || "Unable to update agency settings.");
      await load(); setNotice(success); setMemberForm({ name: "", email: "", role: "member" });
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Unable to update agency settings."); }
    finally { setBusy(false); }
  }

  async function runKeywordAction(action: "overview" | "ideas" | "gap") {
    setBusy(true); setError(""); setNotice("");
    try {
      const payload = action === "overview"
        ? { action, keyword: keywordQuery, location: keywordMarket }
        : action === "ideas"
          ? { action, keywords: seedKeywords.split(/[\n,]+/).map((value) => value.trim()).filter(Boolean), location: keywordMarket, limit: 100 }
          : { action, domain: gapDomain, competitors: gapCompetitors.split(/[\n,]+/).map((value) => value.trim()).filter(Boolean), location: keywordMarket };
      const response = await fetch("/api/keywords", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error || "Keyword research failed.");
      if (action === "overview") setKeywordOverview(result);
      if (action === "ideas") setKeywordIdeas(result.keywords || []);
      if (action === "gap") setKeywordGap(result);
      await load();
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Keyword research failed."); }
    finally { setBusy(false); }
  }

  async function createKeywordList() {
    if (!newKeywordList.trim()) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/keywords", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "createList", name: newKeywordList.trim() }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error || "Unable to create keyword list.");
      setNewKeywordList(""); await load(); setNotice("Keyword list created.");
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Unable to create keyword list."); }
    finally { setBusy(false); }
  }

  async function saveKeywordList(listId: string, keywords: string[]) {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/keywords", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "saveKeywords", listId, keywords }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error || "Unable to save keywords.");
      await load(); setNotice(`${result.saved} keywords saved.`);
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Unable to save keywords."); }
    finally { setBusy(false); }
  }

  async function copyOutreachDraft(text: string) {
    setOutreachCopyNotice("");
    try {
      await navigator.clipboard.writeText(text);
      setOutreachCopyNotice("Draft copied to clipboard.");
    } catch (copyError) {
      setOutreachError(copyError instanceof Error ? `Unable to copy the draft: ${copyError.message}` : "Unable to copy the draft.");
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link href="/" className="brand">
          <span className="brand-mark"><Activity size={19} strokeWidth={2.5} /></span>
          <span><strong>united</strong><small>SEO INTELLIGENCE</small></span>
        </Link>
        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-select">
          {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? (
            <OrganizationSwitcher
              hidePersonal
              createOrganizationMode="modal"
              afterCreateOrganizationUrl="/"
              afterSelectOrganizationUrl="/"
            />
          ) : (
            <span>Configure Clerk authentication</span>
          )}
        </div>
        <div className="nav-label">ANALYZE</div>
        <nav className="side-nav" aria-label="Primary navigation">
          {NAVIGATION.map(({ id, label, icon: Icon }) => (
            <button type="button" key={id} className={`nav-item ${view === id ? "active" : ""}`} onClick={() => { setView(id); setError(""); setNotice(""); }}>
              <Icon size={17} strokeWidth={1.8} /> <span>{label}</span>
              {id === "reports" && reports.length > 0 && <span className="nav-count">{reports.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className={`provider-state ${providerStatus.leadDiscovery ? "connected" : ""}`}>
            <span className="provider-dot" />
            <span><strong>{providerStatus.leadDiscovery ? "Discovery connected" : "Setup required"}</strong><small>Google Places provider</small></span>
          </div>
          {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? (
            <div className="user-profile"><UserButton /></div>
          ) : (
            <div className="user-profile"><span><strong>Authentication required</strong><small>Configure Clerk to continue</small></span></div>
          )}
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-divider">/</span><strong>{NAVIGATION.find((item) => item.id === view)?.label}</strong></div>
          <div className="top-actions">
            <span className="updated-label"><span className="live-dot" /> Live campaign updates</span>
            <Button className="primary-button" onClick={() => { setError(""); setNotice(""); setCampaignOpen(true); }}><Plus size={16} /> New campaign</Button>
          </div>
        </header>
        <section className="page-content">
          {error && <Alert color="danger" toggle={() => setError("")} className="status-alert"><CircleAlert size={17} />{error}</Alert>}
          {notice && <Alert color="success" toggle={() => setNotice("")} className="status-alert"><Check size={17} />{notice}</Alert>}
          {!providerStatus.leadDiscovery && (
            <div className="setup-banner">
              <div className="setup-icon"><Settings2 size={18} /></div>
              <div><strong>Connect lead discovery to launch your first campaign</strong><p>Add a Google Places API key as <code>GOOGLE_PLACES_API_KEY</code> in the server environment. No lead data is fabricated.</p></div>
              <span className="setup-status">ACTION REQUIRED</span>
            </div>
          )}
          {view === "overview" && (providerStatus.leadDiscovery || providerStatus.dataForSeo || providerStatus.pageSpeed || providerStatus.ai) && (
            <div className="provider-summary">
              <ProviderChip label="Business discovery" configured={providerStatus.leadDiscovery} />
              <ProviderChip label="Keywords & backlinks" configured={providerStatus.dataForSeo} />
              <ProviderChip label="PageSpeed Insights" configured={providerStatus.pageSpeed} />
              <ProviderChip label="AI insights" configured={providerStatus.ai} />
            </div>
          )}
          {view === "overview" && (
            <>
              <div className="page-heading">
                <div><div className="eyebrow">YOUR SEO PIPELINE</div><h1>Welcome to your workspace</h1><p>Discover promising businesses and turn real audit evidence into client-ready reports.</p></div>
                <Button outline className="secondary-button" onClick={() => { void load(); }}><Activity size={15} /> Refresh data</Button>
              </div>
              <div className="metric-grid">
                <MetricCard icon={Target} label="Campaigns running" value={activeCampaigns.length} sub={`${campaigns.length} total campaigns`} tone="blue" />
                <MetricCard icon={Users} label="Businesses discovered" value={campaigns.reduce((sum, campaign) => sum + campaign.totalLeads, 0)} sub="Across all campaigns" tone="teal" />
                <MetricCard icon={FileCheck2} label="Reports generated" value={completed.length} sub={`${reports.filter((item) => item.status === "failed").length} audits need attention`} tone="violet" />
                <MetricCard icon={Gauge} label="Average SEO health" value={completed.length ? `${avgScore}/100` : "—"} sub="Based on completed audits" tone="amber" />
              </div>
              <div className="dashboard-grid">
                <div className="panel score-panel">
                  <PanelHeader title="SEO health distribution" subtitle={completed.length ? `Score distribution across ${completed.length} completed audits` : "Your score distribution will appear after the first audit"} trailing={<span className="panel-tag"><Activity size={13} /> AUDIT SCORES</span>} />
                  {completed.length ? (
                    <div className="chart-wrap">
                      <ResponsiveContainer width="100%" height={240}>
                        <AreaChart data={scoreDistribution} margin={{ top: 10, right: 15, left: -18, bottom: 0 }}>
                          <defs><linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#228981" stopOpacity={0.22} /><stop offset="100%" stopColor="#228981" stopOpacity={0} /></linearGradient></defs>
                          <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#e9eef2" />
                          <XAxis dataKey="range" tickLine={false} axisLine={false} tick={{ fill: "#748395", fontSize: 11 }} />
                          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#748395", fontSize: 11 }} />
                          <Tooltip contentStyle={{ border: "1px solid #e2e9ee", borderRadius: 8, boxShadow: "0 8px 24px #26374612" }} />
                          <Area type="monotone" dataKey="count" name="Reports" stroke="#258b81" strokeWidth={2.5} fill="url(#scoreFill)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  ) : <EmptyChart icon={BarChart3} title="No audit data yet" text="Start a lead campaign to populate this chart with measured website scores." />}
                </div>
                <div className="panel status-panel">
                  <PanelHeader title="Campaign health" subtitle="Current pipeline status" trailing={<span className="panel-tag">OVERVIEW</span>} />
                  {campaigns.length ? (
                    <div className="status-chart">
                      <div className="donut-wrap">
                        <ResponsiveContainer width="100%" height={180}>
                          <PieChart><Pie data={campaignStatuses} dataKey="value" nameKey="name" innerRadius={55} outerRadius={76} paddingAngle={3} stroke="none">{campaignStatuses.map((item) => <Cell key={item.name} fill={item.color} />)}</Pie><Tooltip /></PieChart>
                        </ResponsiveContainer>
                        <div className="donut-label"><strong>{campaigns.length}</strong><span>campaigns</span></div>
                      </div>
                      <div className="legend-list">{campaignStatuses.map((item) => <div key={item.name}><span className="legend-dot" style={{ backgroundColor: item.color }} /><span>{item.name}</span><strong>{item.value}</strong></div>)}</div>
                    </div>
                  ) : <EmptyChart icon={Target} title="Nothing in the pipeline" text="Create a campaign to discover local businesses and audit eligible websites." />}
                </div>
              </div>
              <div className="panel recent-panel">
                <PanelHeader title="Recent SEO reports" subtitle="Latest audit results across your workspace" trailing={<button className="text-link" type="button" onClick={() => setView("reports")}>View all reports <ArrowUpRight size={14} /></button>} />
                <ReportTable reports={reports.slice(0, 5)} compact onSelect={toggleSelected} selected={selectedReports} />
              </div>
            </>
          )}
          {view === "campaigns" && (
            <>
              <div className="page-heading">
                <div><div className="eyebrow">DISCOVER & AUDIT</div><h1>Campaigns</h1><p>One workflow from industry-specific discovery to individual SEO reports.</p></div>
                <Button className="primary-button" onClick={() => setCampaignOpen(true)}><Plus size={16} /> Create campaign</Button>
              </div>
              <div className="campaign-summary-strip">
                <SummaryItem icon={Target} title="Campaigns" value={campaigns.length} />
                <SummaryItem icon={Clock3} title="In progress" value={activeCampaigns.length} />
                <SummaryItem icon={Globe2} title="Websites qualified" value={campaigns.reduce((sum, campaign) => sum + campaign.eligibleLeads, 0)} />
                <SummaryItem icon={FileCheck2} title="Reports completed" value={completed.length} />
              </div>
              <div className="panel campaign-list-panel">
                <PanelHeader title="All campaigns" subtitle="Progress updates automatically every five seconds" trailing={<span className="panel-tag"><span className="live-dot" /> LIVE</span>} />
                {campaigns.length ? <div className="table-responsive"><Table className="data-table campaign-table" responsive={false}>
                  <thead><tr><th>CAMPAIGN</th><th>LEADS</th><th>REPORTS</th><th>PROGRESS</th><th>STATUS</th><th>CREATED</th></tr></thead>
                  <tbody>{campaigns.map((campaign) => {
                    const finished = campaign.completedReports + campaign.failedReports;
                    const progress = campaign.eligibleLeads ? Math.round(finished / campaign.eligibleLeads * 100) : campaign.status === "complete" ? 100 : 0;
                    return <tr key={campaign.id}>
                      <td><strong className="table-company">{campaign.industry}</strong><span className="table-subtext">{campaign.location} · {campaign.requestedLeads} requested</span>{campaign.error && <span className="table-error">{campaign.error}</span>}</td>
                      <td><span className="cell-strong">{campaign.totalLeads}</span><span className="table-subtext">{campaign.eligibleLeads} with websites</span></td>
                      <td><span className="cell-strong">{campaign.completedReports}</span><span className="table-subtext">{campaign.failedReports} failed</span></td>
                      <td className="progress-cell"><div className="progress-label"><span>{progress}%</span><span>{finished}/{campaign.eligibleLeads}</span></div><Progress value={progress} /></td>
                      <td><StatusPill status={campaign.status} /></td><td>{formatDate(campaign.createdAt)}</td>
                    </tr>;
                  })}</tbody>
                </Table></div> : <EmptyChart icon={Target} title="No campaigns yet" text="Configure Google Places and create a campaign to discover businesses in your target market." action={<Button className="primary-button" onClick={() => setCampaignOpen(true)}><Plus size={15} /> New campaign</Button>} />}
              </div>
              <div className="note-box"><ShieldCheck size={17} /><p>Reports are created only for discovered businesses with a verified, reachable website. Failed or incomplete audits are labeled explicitly and never replaced with sample results.</p></div>
            </>
          )}
          {view === "qualification" && (
            <>
              <div className="page-heading">
                <div><div className="eyebrow">QUALIFY & PRIORITIZE</div><h1>Lead qualification</h1><p>Find businesses with measured SEO needs and evidence of a realistic opportunity to improve.</p></div>
                <Button className="primary-button" onClick={() => setCampaignOpen(true)}><Plus size={16} /> New campaign</Button>
              </div>
              <section className="lead-priority-panel" aria-label="Lead qualification summary">
                <div className="lead-priority-heading"><span className="summary-icon"><Target size={17} /></span><div><strong>Evidence-based service fit</strong><small>Scores combine SEO need and opportunity evidence. They do not predict purchase intent or business results.</small></div></div>
                <div className="lead-priority-stats"><span><strong>{highPriorityLeads}</strong>High priority</span><span><strong>{promisingLeads}</strong>Promising</span><span><strong>{qualifiedReports.length}</strong>Leads scored</span></div>
              </section>
              <div className="qualification-summary-grid">
                <MetricCard icon={CircleAlert} label="High SEO service fit" value={highPriorityLeads} sub="Strong need and opportunity evidence" tone="teal" />
                <MetricCard icon={Target} label="Promising opportunities" value={promisingLeads} sub="Worth reviewing for SEO services" tone="amber" />
                <MetricCard icon={Users} label="Lower priority" value={qualifiedReports.filter((report) => report.qualification?.priority === "low").length} sub="Less combined evidence today" tone="blue" />
                <MetricCard icon={FileCheck2} label="Businesses scored" value={qualifiedReports.length} sub={`${completed.length} completed audits`} tone="violet" />
              </div>
              <div className="qualification-toolbar">
                <div className="search-field"><Search size={16} /><Input aria-label="Search qualified leads" placeholder="Search business or website" value={qualificationSearch} onChange={(event) => setQualificationSearch(event.target.value)} /></div>
                <Input type="select" aria-label="Filter qualified leads by campaign" value={qualificationCampaignFilter} onChange={(event) => setQualificationCampaignFilter(event.target.value)} className="status-select"><option value="all">All campaigns</option>{campaigns.map((campaign) => <option key={campaign.id} value={campaign.id}>{campaign.industry} · {campaign.location}</option>)}</Input>
                <Input type="select" aria-label="Filter qualified leads by priority" value={qualificationPriorityFilter} onChange={(event) => setQualificationPriorityFilter(event.target.value)} className="status-select"><option value="all">All priorities</option><option value="high">High priority</option><option value="promising">Promising</option><option value="low">Lower priority</option></Input>
                <span className="qualification-result-count">{prioritizedLeads.length} of {qualifiedReports.length} scored leads</span>
              </div>
              <div className="lead-priority-method"><strong>How to read this list:</strong> Leads are ranked by a combined score that balances measured audit need with evidence of a practical SEO opportunity, including crawl coverage, actionable findings, search-market data and PageSpeed diagnostics. Budget and willingness to buy are not measured.</div>
              <div className="panel qualification-list-panel">
                {prioritizedLeads.length ? <div className="table-responsive"><Table className="data-table qualification-table" responsive={false}>
                  <thead><tr><th>RANK</th><th>BUSINESS</th><th>SEO SERVICE FIT</th><th>SEO NEED</th><th>OPPORTUNITY</th><th>NEED SIGNAL</th><th>OPPORTUNITY SIGNAL</th><th><span className="visually-hidden">Report</span></th></tr></thead>
                  <tbody>{prioritizedLeads.map((report, index) => {
                    const qualification = report.qualification;
                    if (!qualification) return null;
                    return <tr key={report.id}>
                      <td><span className="lead-rank">{index + 1}</span></td>
                      <td><Link href={`/reports/${report.id}`} className="business-link"><span className="business-logo">{report.companyName.slice(0, 1).toUpperCase()}</span><span><strong>{report.companyName}</strong><small>{report.industry} · {report.website || "Website unavailable"}</small></span></Link></td>
                      <td><PriorityBadge qualification={qualification} /></td>
                      <td><ScoreBadge score={qualification.needScore} /></td>
                      <td><ScoreBadge score={qualification.opportunityScore} /></td>
                      <td className="qualification-signal">{qualification.needSignals[0] ?? "No specific audit finding recorded."}</td>
                      <td className="qualification-signal">{qualification.opportunitySignals[0] ?? "Opportunity evidence is limited."}</td>
                      <td><Link href={`/reports/${report.id}`} className="row-action" aria-label={`View ${report.companyName} report`}><ArrowUpRight size={16} /></Link></td>
                    </tr>;
                  })}</tbody>
                </Table></div> : <EmptyChart icon={ShieldCheck} title={qualifiedReports.length ? "No matching leads" : "No scored leads yet"} text={qualifiedReports.length ? "Adjust your search or filters to see prioritized businesses." : "Create a campaign and complete website audits to score businesses using SEO need and opportunity evidence."} action={!qualifiedReports.length ? <Button className="primary-button" onClick={() => setCampaignOpen(true)}><Plus size={15} /> Start a campaign</Button> : undefined} />}
              </div>
            </>
          )}
          {view === "outreach" && (
            <>
              <div className="page-heading">
                <div><div className="eyebrow">PERSONALIZED OUTREACH</div><h1>Outreach drafts</h1><p>Build prospect-specific email and LinkedIn messages from verified audit findings.</p></div>
                <span className="outreach-evidence-note"><ShieldCheck size={15} /> Evidence-based drafts · review before sending</span>
              </div>
              <div className="outreach-selector panel">
                <div><strong>Choose a prospect</strong><small>Only completed audits with at least one finding are available.</small></div>
                <Input type="select" aria-label="Select prospect for outreach" value={selectedOutreachId} onChange={(event) => setSelectedOutreachId(event.target.value)} disabled={!outreachCandidates.length}>
                  {!outreachCandidates.length && <option value="">No audited prospects with findings</option>}
                  {outreachCandidates.map((prospect) => <option key={prospect.id} value={prospect.id}>{prospect.companyName} · {prospect.industry} · {prospect.campaignName}</option>)}
                </Input>
              </div>
              {outreachError && <Alert color="danger" className="status-alert"><CircleAlert size={17} />{outreachError}</Alert>}
              {outreachCopyNotice && <Alert color="success" className="status-alert"><Check size={17} />{outreachCopyNotice}</Alert>}
              {outreachLoading && <div className="outreach-loading"><LoaderCircle size={18} className="loading-icon" /> Loading verified audit evidence…</div>}
              {!outreachLoading && !outreachCandidates.length && <div className="panel outreach-empty"><EmptyChart icon={Mail} title="No outreach-ready prospects yet" text="Run a website audit that records at least one finding. Personalized drafts will be based on those real audit results." /></div>}
              {!outreachLoading && outreachReport && outreachDrafts && (
                <>
                  <div className="outreach-prospect panel">
                    <span className="business-logo">{outreachReport.companyName.slice(0, 1).toUpperCase()}</span>
                    <div className="outreach-prospect-info"><strong>{outreachReport.companyName}</strong><a href={outreachReport.website} target="_blank" rel="noreferrer">{outreachReport.website}</a><small>Audit: {formatDate(outreachReport.auditDate)} · {outreachReport.evidence.pagesAudited} pages reviewed</small></div>
                    <Link href={`/reports/${outreachReport.id}`} className="secondary-button"><FileText size={14} /> View audit report</Link>
                  </div>
                  <section className="outreach-evidence panel" aria-label="Audit findings used for outreach">
                    <PanelHeader title="Specific audit findings" subtitle="These real findings are referenced in the drafts below." trailing={<span className="panel-tag"><ShieldCheck size={13} /> VERIFIED EVIDENCE</span>} />
                    <div className="outreach-finding-list">{rankOutreachFindings(outreachReport.findings).slice(0, 3).map((finding) => (
                      <article className="outreach-finding" key={finding.id}>
                        <div className="outreach-finding-title"><span className={`severity-tag ${finding.severity}`}>{finding.severity}</span><strong>{finding.title}</strong></div>
                        {finding.affectedUrls.length > 0 && <div className="outreach-finding-detail"><strong>Affected page{finding.affectedUrls.length === 1 ? "" : "s"}</strong>{finding.affectedUrls.slice(0, 3).map((url) => <a key={url} href={url} target="_blank" rel="noreferrer">{url}</a>)}</div>}
                        {finding.evidence && <div className="outreach-finding-detail"><strong>Audit evidence</strong><p>{finding.evidence}</p></div>}
                        {finding.whyItMatters && <div className="outreach-finding-detail"><strong>Why it matters</strong><p>{finding.whyItMatters}</p></div>}
                        {finding.recommendation && <div className="outreach-finding-detail"><strong>Suggested next step</strong><p>{finding.recommendation}</p></div>}
                      </article>
                    ))}</div>
                  </section>
                  <div className="outreach-drafts-grid">
                    <section className="panel outreach-draft-card">
                      <PanelHeader title="Personalized email" subtitle="Subject line, specific issue and direct call to action" trailing={<Mail size={17} className="outreach-card-icon" />} />
                      <div className="outreach-draft-fields">
                        <DraftFieldEditor label="Subject line" value={outreachDrafts.email.subject} onChange={(value) => updateOutreachEmail("subject", value)} />
                        <DraftFieldEditor label="Email message" value={outreachDrafts.email.body} multiline onChange={(value) => updateOutreachEmail("body", value)} />
                        <DraftFieldEditor label="Call to action" value={outreachDrafts.email.cta} multiline onChange={(value) => updateOutreachEmail("cta", value)} />
                        <Button outline className="secondary-button outreach-copy-button" onClick={() => void copyOutreachDraft(`${outreachDrafts.email.subject}\n\n${outreachDrafts.email.body}\n\n${outreachDrafts.email.cta}`)}><Copy size={14} /> Copy email draft</Button>
                      </div>
                    </section>
                    <section className="panel outreach-draft-card">
                      <PanelHeader title="LinkedIn message" subtitle="Concise opener grounded in a specific website issue" trailing={<MessageSquare size={17} className="outreach-card-icon" />} />
                      <div className="outreach-draft-fields">
                        <DraftFieldEditor label="Message" value={outreachDrafts.linkedin.message} multiline onChange={(value) => updateOutreachLinkedIn("message", value)} />
                        <DraftFieldEditor label="Call to action" value={outreachDrafts.linkedin.cta} multiline onChange={(value) => updateOutreachLinkedIn("cta", value)} />
                        <Button outline className="secondary-button outreach-copy-button" onClick={() => void copyOutreachDraft(`${outreachDrafts.linkedin.message}\n\n${outreachDrafts.linkedin.cta}`)}><Copy size={14} /> Copy LinkedIn message</Button>
                      </div>
                    </section>
                  </div>
                  <section className="panel outreach-sequence">
                    <PanelHeader title="Email follow-up sequence" subtitle="Editable follow-ups with spaced timing and a fresh, finding-specific angle" trailing={<span className="panel-tag">3 FOLLOW-UPS</span>} />
                    <div className="outreach-followups">{outreachDrafts.followUps.map((followUp, index) => (
                      <article className="outreach-followup" key={followUp.timing}>
                        <div className="outreach-followup-heading"><span>{String(index + 1).padStart(2, "0")}</span><strong>{followUp.timing}</strong><small>after initial outreach</small></div>
                        <div className="outreach-draft-fields">
                          <DraftFieldEditor label="Subject line" value={followUp.subject} onChange={(value) => updateOutreachFollowUp(index, "subject", value)} />
                          <DraftFieldEditor label="Message" value={followUp.body} multiline onChange={(value) => updateOutreachFollowUp(index, "body", value)} />
                          <DraftFieldEditor label="Call to action" value={followUp.cta} multiline onChange={(value) => updateOutreachFollowUp(index, "cta", value)} />
                          <Button outline className="secondary-button outreach-copy-button" onClick={() => void copyOutreachDraft(`${followUp.subject}\n\n${followUp.body}\n\n${followUp.cta}`)}><Copy size={14} /> Copy follow-up</Button>
                        </div>
                      </article>
                    ))}</div>
                  </section>
                  <div className="note-box outreach-sending-note"><ShieldCheck size={17} /><p>Drafts use audit-recorded issue titles, affected URLs, evidence and recommendations. They are editable suggestions only—review accuracy, personalize the greeting, and confirm the findings remain current before contacting anyone. Messages are not sent automatically.</p></div>
                </>
              )}
            </>
          )}
          {view === "crm" && (
            <>
              <div className="page-heading">
                <div><div className="eyebrow">SALES CRM</div><h1>Prospect pipeline</h1><p>Track every prospect, campaign source, follow-up and deal outcome.</p></div>
                <Button className="primary-button" onClick={() => setView("campaigns")}><Target size={16} /> Discover prospects</Button>
              </div>
              <div className="metric-grid crm-metrics">
                {(["new", "contacted", "meeting", "proposal", "won", "lost"] as const).map((status) => (
                  <div className="metric-card crm-metric" key={status}><div className={`crm-stage-dot ${status}`} /><div className="metric-label">{status === "new" ? "New prospects" : statusLabel(status)}</div><div className="metric-value">{crmProspects.filter((prospect) => prospect.pipelineStatus === status).length}</div><div className="metric-sub">{status === "won" ? "Closed won" : status === "lost" ? "Closed lost" : "Active pipeline"}</div></div>
                ))}
              </div>
              <section className="panel crm-panel">
                <PanelHeader title="Lead pipeline" subtitle={`${filteredCrmProspects.length} prospect${filteredCrmProspects.length === 1 ? "" : "s"} shown`} trailing={<div className="crm-filters"><div className="search-field"><Search size={15} /><Input aria-label="Search CRM" placeholder="Search prospects" value={crmSearch} onChange={(event) => setCrmSearch(event.target.value)} /></div><Input type="select" aria-label="Filter CRM status" value={crmStatusFilter} onChange={(event) => setCrmStatusFilter(event.target.value)} className="status-select"><option value="all">All stages</option><option value="new">New</option><option value="contacted">Contacted</option><option value="meeting">Meeting</option><option value="proposal">Proposal</option><option value="won">Won</option><option value="lost">Lost</option></Input></div>} />
                {!filteredCrmProspects.length ? <EmptyChart icon={Handshake} title="No prospects match" text="Create a campaign or adjust the CRM filters." /> : <div className="table-responsive"><Table className="data-table crm-table" responsive={false}><thead><tr><th>PROSPECT</th><th>PIPELINE</th><th>CONTACT</th><th>CAMPAIGN SOURCE</th><th>NEXT FOLLOW-UP</th><th>VALUE</th><th></th></tr></thead><tbody>{filteredCrmProspects.map((prospect) => (
                  <tr key={prospect.leadId}><td><button type="button" className="crm-company" onClick={() => openCrmProspect(prospect)}><span className="business-logo">{prospect.companyName.slice(0, 1).toUpperCase()}</span><span><strong>{prospect.companyName}</strong><small>{prospect.website || prospect.address || "No website"}</small></span></button></td>
                  <td><Input type="select" aria-label={`Stage for ${prospect.companyName}`} className={`crm-stage-select ${prospect.pipelineStatus}`} value={prospect.pipelineStatus} onChange={(event) => void saveCrm({ leadId: prospect.leadId, action: "update", pipelineStatus: event.target.value })}><option value="new">New</option><option value="contacted">Contacted</option><option value="meeting">Meeting</option><option value="proposal">Proposal</option><option value="won">Won</option><option value="lost">Lost</option></Input></td>
                  <td><strong className="crm-contact">{prospect.contactName || "Not assigned"}</strong><small className="table-subtext">{prospect.contactEmail || prospect.contactPhone || prospect.phone || "—"}</small></td>
                  <td><span className="table-company">{prospect.campaignName}</span><small className="table-subtext">{prospect.industry}</small></td>
                  <td><span className={prospect.nextFollowUpAt ? "crm-follow-up" : "muted-count"}><CalendarDays size={13} /> {prospect.nextFollowUpAt ? formatDate(prospect.nextFollowUpAt) : "Not scheduled"}</span></td>
                  <td><strong className="crm-value">{prospect.dealValue ? prospect.dealValue.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 }) : "—"}</strong></td>
                  <td><Button className="secondary-button" onClick={() => openCrmProspect(prospect)}>Manage</Button></td></tr>
                ))}</tbody></Table></div>}
              </section>
            </>
          )}
          {view === "analytics" && (
            <>
              <div className="page-heading">
                <div><div className="eyebrow">OUTREACH ANALYTICS</div><h1>Conversations & revenue</h1><p>Measure campaign delivery, engagement and downstream pipeline outcomes.</p></div>
                <Button className="primary-button" onClick={() => setAnalyticsOpen(true)} disabled={!crmProspects.length}><Plus size={16} /> Record outcome</Button>
              </div>
              <div className="analytics-disclaimer"><CircleAlert size={16} /><span>Outreach delivery and engagement are manually recorded in this MVP. Provider-synchronized delivery, bounces and replies are not claimed until an inbox integration is connected.</span></div>
              <div className="metric-grid analytics-metrics">
                {[
                  ["Delivered", outreachAnalytics?.totals.delivered ?? 0, "Recorded sends reached"],
                  ["Replies", outreachAnalytics?.totals.replies ?? 0, `${rate(outreachAnalytics?.totals.replies, outreachAnalytics?.totals.delivered)} reply rate`],
                  ["Positive replies", outreachAnalytics?.totals.positiveReplies ?? 0, `${rate(outreachAnalytics?.totals.positiveReplies, outreachAnalytics?.totals.replies)} of replies`],
                  ["Meetings", outreachAnalytics?.totals.meetings ?? 0, "Conversations booked"],
                  ["Qualified", outreachAnalytics?.totals.qualified ?? 0, `${rate(outreachAnalytics?.totals.qualified, outreachAnalytics?.totals.delivered)} of delivered`],
                  ["Closed won", outreachAnalytics?.totals.won ?? 0, `${(outreachAnalytics?.totals.revenue ?? 0).toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 })} revenue`],
                ].map(([label, value, sub]) => <div className="metric-card analytics-metric" key={String(label)}><div className="metric-label">{String(label)}</div><div className="metric-value">{String(value)}</div><div className="metric-sub">{String(sub)}</div></div>)}
              </div>
              <section className="panel analytics-campaigns">
                <PanelHeader title="Campaign performance" subtitle="Every delivery and conversation is attributed to the prospect’s originating campaign." />
                {!outreachAnalytics?.campaigns.length ? <EmptyChart icon={ChartNoAxesCombined} title="No campaign analytics yet" text="Record outcomes for discovered prospects to populate this funnel." /> : <div className="table-responsive"><Table className="data-table analytics-table" responsive={false}><thead><tr><th>CAMPAIGN</th><th>PROSPECTS</th><th>DELIVERED</th><th>BOUNCES</th><th>REPLIES</th><th>POSITIVE</th><th>MEETINGS</th><th>QUALIFIED</th><th>WON</th><th>REVENUE</th></tr></thead><tbody>{outreachAnalytics.campaigns.map((campaign) => <tr key={campaign.id}><td><span className="table-company">{campaign.name}</span><small className="table-subtext">{campaign.industry} · {formatDate(campaign.createdAt)}</small></td><td>{campaign.prospects}</td><td>{campaign.delivered}</td><td><span className={campaign.bounced ? "analytics-bounced" : "muted-count"}>{campaign.bounced}</span></td><td>{campaign.replies}<small className="table-subtext">{rate(campaign.replies, campaign.delivered)} reply rate</small></td><td>{campaign.positiveReplies}</td><td>{campaign.meetings}</td><td>{campaign.qualified}</td><td>{campaign.won}</td><td><strong className="crm-value">{campaign.revenue.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 })}</strong></td></tr>)}</tbody></Table></div>}
              </section>
              <section className="panel analytics-events">
                <PanelHeader title="Recent outcomes" subtitle="Latest manually recorded campaign activity." trailing={<span className="panel-tag">{outreachAnalytics?.events.length ?? 0} EVENTS</span>} />
                {!outreachAnalytics?.events.length ? <div className="analytics-empty">No outcomes have been recorded yet.</div> : <div className="analytics-event-list">{outreachAnalytics.events.map((event) => <div className="analytics-event" key={event.id}><span className={`analytics-event-dot ${event.event_type}`} /><div><strong>{eventLabel(event.event_type)}</strong><small>{event.company_name} · {event.campaign_name}</small>{event.note && <p>{event.note}</p>}</div><time>{formatDate(event.occurred_at)} · {event.channel}</time></div>)}</div>}
              </section>
            </>
          )}
          {view === "keywords" && (
            <>
              <div className="page-heading"><div><div className="eyebrow">KEYWORD RESEARCH</div><h1>Keywords & search demand</h1><p>Provider-backed discovery, competitor gaps and persistent keyword lists.</p></div></div>
              {!keywordData?.configured && <div className="analytics-disclaimer"><CircleAlert size={16} /><span>DataForSEO is not configured. Add DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD on the server to enable live provider data.</span></div>}
              <div className="panel">
                <div className="crm-filters"><Button className={keywordTab === "overview" ? "primary-button" : "secondary-button"} onClick={() => setKeywordTab("overview")}>Overview</Button><Button className={keywordTab === "ideas" ? "primary-button" : "secondary-button"} onClick={() => setKeywordTab("ideas")}>Discovery</Button><Button className={keywordTab === "gap" ? "primary-button" : "secondary-button"} onClick={() => setKeywordTab("gap")}>Keyword gap</Button><Button className={keywordTab === "lists" ? "primary-button" : "secondary-button"} onClick={() => setKeywordTab("lists")}>Saved lists</Button></div>
              </div>
              {keywordTab === "overview" && <section className="panel"><PanelHeader title="Keyword overview" subtitle="Live DataForSEO market metrics" trailing={<div className="crm-filters"><Input value={keywordQuery} onChange={(event) => setKeywordQuery(event.target.value)} placeholder="Enter a keyword" /><Input value={keywordMarket} onChange={(event) => setKeywordMarket(event.target.value)} aria-label="Market" /><Button className="primary-button" disabled={busy || !keywordQuery.trim()} onClick={() => void runKeywordAction("overview")}>{busy ? <LoaderCircle size={15} className="spin" /> : <Search size={15} />} Analyze</Button></div>} />
                {!keywordOverview ? <EmptyChart icon={Search} title="Research a keyword" text="Enter a seed keyword to retrieve provider-backed search volume, difficulty, CPC and related ideas." /> : <><div className="metric-grid"><div className="metric-card"><div className="metric-label">Search volume</div><div className="metric-value">{keywordOverview.searchVolume?.toLocaleString() ?? "Unavailable"}</div></div><div className="metric-card"><div className="metric-label">Difficulty</div><div className="metric-value">{keywordOverview.difficulty?.toLocaleString() ?? "Unavailable"}</div></div><div className="metric-card"><div className="metric-label">CPC</div><div className="metric-value">{keywordOverview.cpc == null ? "Unavailable" : `$${Number(keywordOverview.cpc).toFixed(2)}`}</div></div><div className="metric-card"><div className="metric-label">Intent</div><div className="metric-value text-value">{keywordOverview.intent || "Unavailable"}</div></div></div><small className="table-subtext">Source: {keywordOverview.source} · {keywordOverview.location} · {keywordOverview.language}. Metrics are provider estimates.</small></>}
              </section>}
              {keywordTab === "ideas" && <section className="panel"><PanelHeader title="Keyword discovery" subtitle="Idea results are server-side provider data" trailing={<div className="crm-filters"><Input value={seedKeywords} onChange={(event) => setSeedKeywords(event.target.value)} placeholder="Seeds separated by commas" /><Button className="primary-button" disabled={busy || !seedKeywords.trim()} onClick={() => void runKeywordAction("ideas")}>Discover</Button></div>} />
                {!keywordIdeas.length ? <EmptyChart icon={Sparkles} title="No ideas yet" text="Add one or more seed keywords and discover provider-backed suggestions." /> : <div className="table-responsive"><Table className="data-table"><thead><tr><th>Keyword</th><th>Volume</th><th>Difficulty</th><th>Intent</th><th>CPC</th><th>Action</th></tr></thead><tbody>{keywordIdeas.slice(0, 100).map((row) => <tr key={row.keyword}><td><strong>{row.keyword}</strong></td><td>{row.searchVolume?.toLocaleString() ?? "—"}</td><td>{row.difficulty ?? "—"}</td><td>{row.intent || "—"}</td><td>{row.cpc == null ? "—" : `$${Number(row.cpc).toFixed(2)}`}</td><td><Button size="sm" className="secondary-button" disabled={!keywordData?.lists.length} onClick={() => void saveKeywordList(keywordData!.lists[0].id, [row.keyword])}>Save</Button></td></tr>)}</tbody></Table></div>}
              </section>}
              {keywordTab === "gap" && <section className="panel"><PanelHeader title="Keyword gap" subtitle="Confirmed provider intersections; insufficient data is not treated as a confirmed absence" trailing={<div className="crm-filters"><Input value={gapDomain} onChange={(event) => setGapDomain(event.target.value)} placeholder="Customer domain" /><Input value={gapCompetitors} onChange={(event) => setGapCompetitors(event.target.value)} placeholder="Competitor domains, comma separated" /><Button className="primary-button" disabled={busy || !gapDomain.trim() || !gapCompetitors.trim()} onClick={() => void runKeywordAction("gap")}>Compare</Button></div>} />
                {!keywordGap ? <EmptyChart icon={Globe2} title="Compare domains" text="Provide one customer domain and up to four competitor domains." /> : !keywordGap.rows?.length ? <EmptyChart icon={Globe2} title="No comparable results" text="The provider returned no confirmed intersection rows for this request." /> : <div className="table-responsive"><Table className="data-table"><thead><tr><th>Keyword</th><th>Volume</th><th>Difficulty</th><th>Intent</th><th>Customer position</th><th>URL</th></tr></thead><tbody>{keywordGap.rows.map((row: any, index: number) => <tr key={`${row.keyword}-${index}`}><td><strong>{row.keyword}</strong></td><td>{row.searchVolume?.toLocaleString() ?? "—"}</td><td>{row.difficulty ?? "—"}</td><td>{row.intent || "—"}</td><td>{row.customerPosition ?? "No confirmed ranking data"}</td><td>{row.url || "—"}</td></tr>)}</tbody></Table></div>}
              </section>}
              {keywordTab === "lists" && <section className="panel"><PanelHeader title="Saved keywords" subtitle="Persistent lists scoped to this workspace" trailing={<div className="crm-filters"><Input value={newKeywordList} onChange={(event) => setNewKeywordList(event.target.value)} placeholder="New list name" /><Button className="primary-button" disabled={busy || !newKeywordList.trim()} onClick={() => void createKeywordList()}><Plus size={15} /> Create list</Button></div>} />
                {!keywordData?.lists.length ? <EmptyChart icon={FileText} title="No keyword lists" text="Create a list, then save discovered keywords to it." /> : keywordData.lists.map((list: any) => <div className="keyword-list-card" key={list.id}><div className="keyword-list-heading"><strong>{list.name}</strong><Badge color="light">{list.keywords.length} keywords</Badge></div>{list.keywords.length ? <div className="keyword-chip-list">{list.keywords.map((item: any) => <Badge color="secondary" className="keyword-chip" key={item.id}>{item.keyword}</Badge>)}</div> : <small className="table-subtext">This list is empty.</small>}</div>)}
              </section>}
            </>
          )}
          {view === "clients" && (
            <>
              <div className="page-heading"><div><div className="eyebrow">CLIENT SEO WORKSPACE</div><h1>Client delivery hub</h1><p>Manage website goals, tasks, keyword movement and monthly work history.</p></div><Button className="primary-button" onClick={() => setClientModal("create")} disabled={!clientData?.wonProspects.length}><Plus size={16} /> Add won client</Button></div>
              {!clientData?.clients.length ? <div className="panel"><EmptyChart icon={BriefcaseBusiness} title="No client workspaces yet" text="Convert a won CRM opportunity into a client workspace to begin SEO delivery." action={<Button className="primary-button" onClick={() => setClientModal("create")} disabled={!clientData?.wonProspects.length}>Create workspace</Button>} /></div> : <>
                <div className="client-layout"><aside className="panel client-list"><div className="panel-header"><div><h2>Active clients</h2><p>{clientData.clients.length} workspaces</p></div></div>{clientData.clients.map((client) => <button type="button" key={client.id} className={`client-list-item ${selectedClientId === client.id ? "active" : ""}`} onClick={() => setSelectedClientId(client.id)}><span className="business-logo">{client.companyName.slice(0,1).toUpperCase()}</span><span><strong>{client.companyName}</strong><small>{client.website || "Website pending"}</small></span></button>)}</aside>
                {selectedClient && <div className="client-detail"><section className="panel client-overview"><PanelHeader title={selectedClient.companyName} subtitle={selectedClient.website || "Website pending"} trailing={<span className="status-pill complete"><span />Active</span>} /><div className="client-goals"><strong>Website goals</strong><div>{selectedClient.goals.map((goal) => <span key={goal}>{goal}</span>)}</div></div></section>
                <section className="panel client-section"><PanelHeader title="SEO task plan" subtitle={`${selectedClient.tasks.filter((task) => task.status === "done").length} of ${selectedClient.tasks.length} tasks complete`} trailing={<Button className="secondary-button" onClick={() => setClientModal("task")}><Plus size={14} /> Task</Button>} /><div className="client-task-list">{selectedClient.tasks.length ? selectedClient.tasks.map((task) => <div className="client-task" key={task.id}><span className={`task-status ${task.status}`} /><div><strong>{task.title}</strong><small>{task.category} · {task.priority} priority{task.assignee ? ` · ${task.assignee}` : ""}</small>{task.description && <p>{task.description}</p>}</div><span className="task-status-label">{task.status.replace("-", " ")}</span>{task.dueDate && <time>{formatDate(task.dueDate)}</time>}</div>) : <div className="analytics-empty">No SEO tasks have been added.</div>}</div></section>
                <div className="client-data-grid"><section className="panel client-section"><PanelHeader title="Keyword tracking" subtitle="Position and search-volume history" trailing={<Button className="secondary-button" onClick={() => setClientModal("keyword")}><Plus size={14} /> Keyword</Button>} />{selectedClient.keywords.length ? <div className="table-responsive"><Table className="data-table"><thead><tr><th>KEYWORD</th><th>POSITION</th><th>CHANGE</th><th>VOLUME</th></tr></thead><tbody>{selectedClient.keywords.map((keyword) => { const change=(keyword.previousPosition ?? keyword.currentPosition ?? 0)-(keyword.currentPosition ?? 0); return <tr key={keyword.id}><td><strong className="table-company">{keyword.keyword}</strong><small className="table-subtext">{keyword.location || "Global"}</small></td><td>{keyword.currentPosition ?? "—"}</td><td><span className={change > 0 ? "keyword-up" : change < 0 ? "keyword-down" : "muted-count"}>{change > 0 ? `↑ ${change}` : change < 0 ? `↓ ${Math.abs(change)}` : "—"}</span></td><td>{keyword.searchVolume?.toLocaleString() ?? "—"}</td></tr>; })}</tbody></Table></div> : <div className="analytics-empty">No keywords are tracked yet.</div>}</section>
                <section className="panel client-section"><PanelHeader title="Monthly reports" subtitle="Published work and outcomes" trailing={<Button className="secondary-button" onClick={() => setClientModal("report")}><Plus size={14} /> Report</Button>} />{selectedClient.reports.length ? <div className="client-report-list">{selectedClient.reports.map((report) => <article key={report.id}><div><strong>{report.title}</strong><small>{report.period} · {report.tasksCompleted} tasks completed</small></div><p>{report.summary}</p>{report.highlights.length > 0 && <ul>{report.highlights.slice(0,3).map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>}</article>)}</div> : <div className="analytics-empty">No monthly reports have been published.</div>}</section></div></div>}</div></>}
            </>
          )}
          {view === "automation" && (
            <>
              <div className="page-heading"><div><div className="eyebrow">SEO AUTOMATION AGENT</div><h1>Approve and publish improvements</h1><p>Prepare fixes, compare previews, and publish only after explicit approval.</p></div><Button className="primary-button" onClick={() => setAutomationModal(true)} disabled={!automationData?.clients.length}><Plus size={16} /> New change</Button></div>
              <div className="automation-toolbar"><FormGroup><Label>Client</Label><Input type="select" value={selectedAutomationClientId} onChange={(event) => setSelectedAutomationClientId(event.target.value)}>{automationData?.clients.map((client) => <option key={client.id} value={client.id}>{client.companyName}</option>)}</Input></FormGroup><div className="automation-safety"><ShieldCheck size={16} /><span><strong>Approval guard enabled</strong><small>Nothing is published without approval.</small></span></div></div>
              {!automationData?.changes.filter((change) => change.clientId === selectedAutomationClientId).length ? <div className="panel"><EmptyChart icon={Bot} title="No SEO changes yet" text="Create a fix suggestion and review its before/after preview before approving it." /></div> : <div className="automation-change-list">{automationData?.changes.filter((change) => change.clientId === selectedAutomationClientId).map((change) => <article className="panel automation-change" key={change.id}><div className="automation-change-head"><div><span className={`risk-pill ${change.risk}`}>{change.risk} risk</span><strong>{change.title}</strong><small>{change.category} · {change.changeField} · {change.targetUrl}</small></div><span className={`status-pill ${change.status}`}>{change.status.replaceAll("_", " ")}</span></div><div className="automation-preview"><div><span>Current</span><p>{change.currentValue || "No current value captured"}</p></div><div><span>Proposed</span><p>{change.proposedValue}</p></div></div>{change.verificationResult && <div className={`automation-verification ${change.verificationStatus}`}><ShieldCheck size={15} /><span><strong>{change.verificationStatus}</strong><small>{change.verificationResult}</small></span></div>}<div className="automation-actions"><div className="automation-history">{change.history.slice(0, 3).map((item) => <span key={item.id}>{item.action} · {formatDate(item.createdAt)}</span>)}</div>{change.status === "draft" && <><Button className="secondary-button" onClick={() => void updateAutomationChange(change.id, "reject")} disabled={busy}>Reject</Button><Button className="primary-button" onClick={() => void updateAutomationChange(change.id, "approve")} disabled={busy}>Approve</Button></>} {change.status === "approved" && <Button className="primary-button" onClick={() => void updateAutomationChange(change.id, "publish")} disabled={busy}>Publish manually</Button>}{change.status === "published" && change.verificationStatus === "pending" && <Button className="secondary-button" onClick={() => void updateAutomationChange(change.id, "verify")} disabled={busy}><ShieldCheck size={14} /> Verify live change</Button>}</div></article>)}</div>}
              <Modal isOpen={automationModal} toggle={() => setAutomationModal(false)} centered scrollable size="lg" className="automation-modal"><ModalHeader toggle={() => setAutomationModal(false)}>Prepare SEO improvement</ModalHeader><ModalBody><div className="automation-form-grid"><FormGroup><Label>Change title</Label><Input value={automationForm.title} onChange={(event) => setAutomationForm({ ...automationForm, title: event.target.value })} placeholder="Improve homepage title" /></FormGroup><FormGroup><Label>Target URL</Label><Input type="url" value={automationForm.targetUrl} onChange={(event) => setAutomationForm({ ...automationForm, targetUrl: event.target.value })} placeholder={automationData?.clients.find((client) => client.id === selectedAutomationClientId)?.website || "https://example.com"} /></FormGroup><FormGroup><Label>Category</Label><Input type="select" value={automationForm.category} onChange={(event) => setAutomationForm({ ...automationForm, category: event.target.value })}><option value="technical">Technical</option><option value="on-page">On-page</option><option value="content">Content</option><option value="link-building">Link building</option><option value="local">Local</option><option value="reporting">Reporting</option></Input></FormGroup><FormGroup><Label>Risk</Label><Input type="select" value={automationForm.risk} onChange={(event) => setAutomationForm({ ...automationForm, risk: event.target.value })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></Input></FormGroup><FormGroup><Label>Field</Label><Input value={automationForm.changeField} onChange={(event) => setAutomationForm({ ...automationForm, changeField: event.target.value })} placeholder="title, meta description, H1…" /></FormGroup></div><FormGroup><Label>Current value</Label><Input type="textarea" rows={3} value={automationForm.currentValue} onChange={(event) => setAutomationForm({ ...automationForm, currentValue: event.target.value })} /></FormGroup><FormGroup><Label>Approved value / proposed change</Label><Input type="textarea" rows={4} value={automationForm.proposedValue} onChange={(event) => setAutomationForm({ ...automationForm, proposedValue: event.target.value })} /></FormGroup></ModalBody><ModalFooter><Button color="link" className="cancel-button" onClick={() => setAutomationModal(false)}>Cancel</Button><Button className="primary-button" onClick={() => void saveAutomationChange()} disabled={busy || !selectedAutomationClientId || !automationForm.title.trim() || !automationForm.targetUrl.trim() || !automationForm.proposedValue.trim()}>{busy ? "Preparing…" : "Create preview"}</Button></ModalFooter></Modal>
            </>
          )}
          {view === "agency" && (
            <>
              <div className="page-heading"><div><div className="eyebrow">AGENCY SAAS PLATFORM</div><h1>Agency administration</h1><p>Manage branding, organization access and account activity. Billing will be connected in a separate implementation stage.</p></div><Badge className="agency-plan-badge">{agencyData?.agency.plan || "starter"}</Badge></div>
              <div className="agency-grid">
                <section className="panel agency-settings"><PanelHeader title="White-label identity" subtitle="Brand this agency workspace for its clients." /><div className="agency-form"><FormGroup><Label>Agency name</Label><Input value={agencyForm.name} onChange={(event) => setAgencyForm({ ...agencyForm, name: event.target.value })} /></FormGroup><FormGroup><Label>Workspace URL</Label><Input value={agencyForm.slug} onChange={(event) => setAgencyForm({ ...agencyForm, slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} /></FormGroup><FormGroup><Label>Primary color</Label><Input type="color" value={agencyForm.primaryColor} onChange={(event) => setAgencyForm({ ...agencyForm, primaryColor: event.target.value })} /></FormGroup><FormGroup><Label>Logo URL</Label><Input type="url" value={agencyForm.logoUrl} onChange={(event) => setAgencyForm({ ...agencyForm, logoUrl: event.target.value })} /></FormGroup><FormGroup><Label>Support email</Label><Input type="email" value={agencyForm.supportEmail} onChange={(event) => setAgencyForm({ ...agencyForm, supportEmail: event.target.value })} /></FormGroup></div><div className="agency-panel-action"><Button className="primary-button" disabled={busy} onClick={() => void saveAgency({ action: "settings", ...agencyForm }, "Agency branding updated.")}>Save branding</Button></div></section>
                <section className="panel agency-subscription"><PanelHeader title="Subscription & limits" subtitle="Plan management is unavailable until Stripe billing is implemented." /><div className="agency-plan-select"><Button disabled className={agencyData?.agency.plan === "starter" ? "selected" : ""}>Starter<small>25 campaigns · 25 clients</small></Button><Button disabled className={agencyData?.agency.plan === "professional" ? "selected" : ""}>Professional<small>250 campaigns · 100 clients</small></Button><Button disabled className={agencyData?.agency.plan === "enterprise" ? "selected" : ""}>Enterprise<small>Available in the billing stage</small></Button></div>{agencyData && <div className="agency-usage">{[["Campaigns",agencyData.usage.campaignsUsed,agencyData.agency.campaignLimit],["Clients",agencyData.usage.clientsUsed,agencyData.agency.clientLimit],["Automations",agencyData.usage.automationsUsed,agencyData.agency.automationLimit],["Team members",agencyData.usage.membersUsed,agencyData.agency.memberLimit]].map(([label,used,limit]) => { const percent=Math.min(100,Math.round(Number(used)/Number(limit)*100)); return <div key={String(label)}><span><strong>{label}</strong><small>{String(used)} / {String(limit)}</small></span><Progress value={percent} /></div>; })}</div>}</section>
              </div>
              <div className="agency-grid lower">
                <section className="panel agency-team"><PanelHeader title="Team permissions" subtitle="Manage organization members and invitations through Clerk." /><div className="agency-member-form"><Input placeholder="Name" value={memberForm.name} onChange={(event) => setMemberForm({ ...memberForm, name:event.target.value })} /><Input type="email" placeholder="Email address" value={memberForm.email} onChange={(event) => setMemberForm({ ...memberForm, email:event.target.value })} /><Input type="select" value={memberForm.role} onChange={(event) => setMemberForm({ ...memberForm, role:event.target.value })}><option value="member">Member</option><option value="admin">Admin</option></Input><Button className="secondary-button" disabled={busy || !memberForm.email.trim()} onClick={() => void saveAgency({ action:"invite_member", ...memberForm }, "Invitation sent.")}><Plus size={14} /> Invite</Button></div><div className="agency-member-list">{agencyData?.members.map((member) => <div key={member.id}><span className="profile-avatar">{member.name.slice(0,1).toUpperCase()}</span><span><strong>{member.name}</strong><small>{member.email}</small></span><Badge>{member.role}</Badge><span className={member.status === "active" ? "member-active" : "member-suspended"}>{member.status}</span></div>)}</div></section>
                <section className="panel agency-audit"><PanelHeader title="Audit log" subtitle="Immutable account activity history." /><div className="agency-audit-list">{agencyData?.auditLogs.length ? agencyData.auditLogs.slice(0,12).map((log) => <div key={log.id}><span /><span><strong>{log.action}</strong><small>{log.actor} · {log.entityType}</small></span><time>{formatDate(log.createdAt)}</time></div>) : <div className="analytics-empty">Account activity will appear here.</div>}</div></section>
              </div>
            </>
          )}
          {view === "reports" && (
            <>
              <div className="page-heading">
                <div><div className="eyebrow">CLIENT-READY DELIVERABLES</div><h1>SEO reports</h1><p>Explore evidence, prioritize fixes and share professional audit PDFs.</p></div>
                <Button className="primary-button" onClick={() => setCampaignOpen(true)}><Plus size={16} /> New campaign</Button>
              </div>
              <section className="lead-priority-panel" aria-label="Lead qualification summary">
                <div className="lead-priority-heading"><span className="summary-icon"><Target size={17} /></span><div><strong>Lead qualification & prioritization</strong><small>Evidence-based service fit from audited SEO need and opportunity signals—not purchase intent.</small></div></div>
                <div className="lead-priority-stats"><span><strong>{highPriorityLeads}</strong>High priority</span><span><strong>{promisingLeads}</strong>Promising</span><span><strong>{qualifiedReports.length}</strong>Audited leads scored</span></div>
              </section>
              <div className="reports-toolbar">
                <div className="reports-count"><strong>{filteredReports.length}</strong> reports <span>·</span> {completed.length} completed</div>
                <div className="report-filters">
                  <div className="search-field"><Search size={16} /><Input aria-label="Search reports" placeholder="Search company or website" value={search} onChange={(event) => setSearch(event.target.value)} /></div>
                  <Input type="select" aria-label="Filter by campaign" value={campaignFilter} onChange={(event) => setCampaignFilter(event.target.value)} className="status-select"><option value="all">All campaigns</option>{campaigns.map((campaign) => <option key={campaign.id} value={campaign.id}>{campaign.industry} · {campaign.location}</option>)}</Input>
                  <Input type="select" aria-label="Filter by score" value={scoreFilter} onChange={(event) => setScoreFilter(event.target.value)} className="status-select"><option value="all">Any score</option><option value="0-39">0–39</option><option value="40-59">40–59</option><option value="60-79">60–79</option><option value="80-100">80–100</option></Input>
                  <Input type="select" aria-label="Filter by severity" value={severityFilter} onChange={(event) => setSeverityFilter(event.target.value)} className="status-select"><option value="all">Any severity</option><option value="critical">Critical</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></Input>
                  <Input type="select" aria-label="Filter by lead priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} className="status-select"><option value="all">Any lead priority</option><option value="high">High priority</option><option value="promising">Promising</option><option value="low">Lower priority</option></Input>
                  <Input type="select" aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="status-select">
                    <option value="all">All statuses</option><option value="complete">Complete</option><option value="partial">Partial</option><option value="running">Running</option><option value="queued">Queued</option><option value="failed">Failed</option>
                  </Input>
                  <Input type="date" aria-label="Audit date from" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} className="date-select" />
                  <Input type="date" aria-label="Audit date to" value={dateTo} onChange={(event) => setDateTo(event.target.value)} className="date-select" />
                  <Button outline className="secondary-button export-button" onClick={() => void downloadSelected()} disabled={!selectedReports.length || busy}><ArrowDownToLine size={15} /> Download selected ({selectedReports.length})</Button>
                </div>
              </div>
              <div className="lead-priority-method"><strong>How prioritization works:</strong> SEO need (measured audit findings) is combined with opportunity evidence (crawl coverage, actionable work, keyword/market data and PageSpeed diagnostics). Budget, purchase intent and guaranteed results are not measured.</div>
              <div className="panel report-list-panel">
                <ReportTable reports={filteredReports} onSelect={toggleSelected} selected={selectedReports} />
                {!filteredReports.length && <EmptyChart icon={FileText} title={reports.length ? "No matching reports" : "Your reports will live here"} text={reports.length ? "Try a different search or status filter." : "Launch a campaign to discover businesses and generate evidence-grounded SEO reports."} action={!reports.length ? <Button className="primary-button" onClick={() => setCampaignOpen(true)}><Plus size={15} /> Start a campaign</Button> : undefined} />}
              </div>
              <div className="report-disclaimer"><Sparkles size={15} /><span>AI analysis is {providerStatus.ai ? "enabled when configured" : "not configured"}. Reports remain evidence-based; unavailable metrics are clearly called out.</span></div>
            </>
          )}
        </section>
      </main>

      <Modal isOpen={clientModal !== null} toggle={() => setClientModal(null)} centered scrollable size="lg" className="client-modal">
        <ModalHeader toggle={() => setClientModal(null)}>{clientModal === "create" ? "Create client workspace" : clientModal === "task" ? "Add SEO task" : clientModal === "keyword" ? "Track keyword" : "Publish monthly report"}</ModalHeader>
        <ModalBody>
          {clientModal === "create" && <><FormGroup><Label>Won prospect</Label><Input type="select" value={clientForm.leadId} onChange={(event) => { const prospect=clientData?.wonProspects.find((item) => item.lead_id===event.target.value); setClientForm({...clientForm,leadId:event.target.value,website:prospect?.website||""}); }}><option value="">Choose won CRM prospect</option>{clientData?.wonProspects.map((prospect)=><option key={prospect.lead_id} value={prospect.lead_id}>{prospect.name}</option>)}</Input></FormGroup><FormGroup><Label>Website</Label><Input value={clientForm.website} onChange={(event)=>setClientForm({...clientForm,website:event.target.value})} /></FormGroup><FormGroup><Label>Primary contact</Label><Input value={clientForm.primaryContact} onChange={(event)=>setClientForm({...clientForm,primaryContact:event.target.value})} /></FormGroup><FormGroup><Label>SEO goals — one per line</Label><Input type="textarea" rows={4} value={clientForm.goals} onChange={(event)=>setClientForm({...clientForm,goals:event.target.value})} /></FormGroup></>}
          {clientModal === "task" && <><FormGroup><Label>Task title</Label><Input value={taskForm.title} onChange={(event)=>setTaskForm({...taskForm,title:event.target.value})} /></FormGroup><div className="crm-modal-grid"><FormGroup><Label>Category</Label><Input type="select" value={taskForm.category} onChange={(event)=>setTaskForm({...taskForm,category:event.target.value})}><option value="technical">Technical</option><option value="on-page">On-page</option><option value="content">Content</option><option value="link-building">Link building</option><option value="local">Local</option><option value="reporting">Reporting</option></Input></FormGroup><FormGroup><Label>Priority</Label><Input type="select" value={taskForm.priority} onChange={(event)=>setTaskForm({...taskForm,priority:event.target.value})}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></Input></FormGroup><FormGroup><Label>Status</Label><Input type="select" value={taskForm.status} onChange={(event)=>setTaskForm({...taskForm,status:event.target.value})}><option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Done</option></Input></FormGroup><FormGroup><Label>Due date</Label><Input type="date" value={taskForm.dueDate} onChange={(event)=>setTaskForm({...taskForm,dueDate:event.target.value})} /></FormGroup></div><FormGroup><Label>Assignee</Label><Input value={taskForm.assignee} onChange={(event)=>setTaskForm({...taskForm,assignee:event.target.value})} /></FormGroup><FormGroup><Label>Description</Label><Input type="textarea" rows={3} value={taskForm.description} onChange={(event)=>setTaskForm({...taskForm,description:event.target.value})} /></FormGroup></>}
          {clientModal === "keyword" && <><div className="crm-modal-grid"><FormGroup><Label>Keyword</Label><Input value={keywordForm.keyword} onChange={(event)=>setKeywordForm({...keywordForm,keyword:event.target.value})} /></FormGroup><FormGroup><Label>Location</Label><Input value={keywordForm.location} onChange={(event)=>setKeywordForm({...keywordForm,location:event.target.value})} /></FormGroup><FormGroup><Label>Current position</Label><Input type="number" min="1" max="1000" value={keywordForm.currentPosition} onChange={(event)=>setKeywordForm({...keywordForm,currentPosition:event.target.value})} /></FormGroup><FormGroup><Label>Monthly search volume</Label><Input type="number" min="0" value={keywordForm.searchVolume} onChange={(event)=>setKeywordForm({...keywordForm,searchVolume:event.target.value})} /></FormGroup></div><FormGroup><Label>Target URL</Label><Input value={keywordForm.targetUrl} onChange={(event)=>setKeywordForm({...keywordForm,targetUrl:event.target.value})} /></FormGroup></>}
          {clientModal === "report" && <><div className="crm-modal-grid"><FormGroup><Label>Period</Label><Input type="month" value={reportForm.period} onChange={(event)=>setReportForm({...reportForm,period:event.target.value})} /></FormGroup><FormGroup><Label>Report title</Label><Input value={reportForm.title} onChange={(event)=>setReportForm({...reportForm,title:event.target.value})} /></FormGroup></div><FormGroup><Label>Summary</Label><Input type="textarea" rows={4} value={reportForm.summary} onChange={(event)=>setReportForm({...reportForm,summary:event.target.value})} /></FormGroup><FormGroup><Label>Highlights — one per line</Label><Input type="textarea" rows={4} value={reportForm.highlights} onChange={(event)=>setReportForm({...reportForm,highlights:event.target.value})} /></FormGroup></>}
        </ModalBody><ModalFooter><Button color="link" className="cancel-button" onClick={() => setClientModal(null)}>Cancel</Button><Button className="primary-button" disabled={busy} onClick={() => void saveClientWorkspace()}>{busy ? "Saving…" : clientModal === "create" ? "Create workspace" : "Save"}</Button></ModalFooter>
      </Modal>
      <Modal isOpen={analyticsOpen} toggle={() => setAnalyticsOpen(false)} centered className="analytics-modal">
        <ModalHeader toggle={() => setAnalyticsOpen(false)}>Record outreach outcome</ModalHeader>
        <ModalBody>
          <div className="analytics-note"><CircleAlert size={16} />This creates an audit trail only. It does not send a message or claim an external delivery event.</div>
          <FormGroup><Label>Prospect</Label><Input type="select" value={analyticsForm.leadId} onChange={(event) => setAnalyticsForm({ ...analyticsForm, leadId: event.target.value })}><option value="">Choose prospect</option>{crmProspects.map((prospect) => <option key={prospect.leadId} value={prospect.leadId}>{prospect.companyName} · {prospect.campaignName}</option>)}</Input></FormGroup>
          <div className="crm-modal-grid"><FormGroup><Label>Outcome</Label><Input type="select" value={analyticsForm.eventType} onChange={(event) => setAnalyticsForm({ ...analyticsForm, eventType: event.target.value })}><option value="delivered">Delivered</option><option value="bounced">Bounced</option><option value="replied">Reply</option><option value="positive_reply">Positive reply</option><option value="meeting">Meeting booked</option><option value="qualified">Qualified lead</option><option value="won">Deal won</option></Input></FormGroup><FormGroup><Label>Channel</Label><Input type="select" value={analyticsForm.channel} onChange={(event) => setAnalyticsForm({ ...analyticsForm, channel: event.target.value })}><option value="email">Email</option><option value="linkedin">LinkedIn</option><option value="phone">Phone</option><option value="meeting">Meeting</option><option value="other">Other</option></Input></FormGroup></div>
          <FormGroup><Label>Event date & time</Label><Input type="datetime-local" value={analyticsForm.occurredAt} onChange={(event) => setAnalyticsForm({ ...analyticsForm, occurredAt: event.target.value })} /></FormGroup>
          <FormGroup><Label>Note</Label><Input type="textarea" rows={3} value={analyticsForm.note} onChange={(event) => setAnalyticsForm({ ...analyticsForm, note: event.target.value })} /></FormGroup>
        </ModalBody>
        <ModalFooter><Button color="link" className="cancel-button" onClick={() => setAnalyticsOpen(false)}>Cancel</Button><Button className="primary-button" disabled={busy || !analyticsForm.leadId} onClick={() => void saveAnalyticsEvent()}>{busy ? "Recording…" : "Record outcome"}</Button></ModalFooter>
      </Modal>
      <Modal isOpen={crmOpen} toggle={() => setCrmOpen(false)} centered scrollable size="lg" className="crm-modal">
        <ModalHeader toggle={() => setCrmOpen(false)}>Manage prospect</ModalHeader>
        <ModalBody>
          {selectedCrmProspect && <div className="crm-modal-prospect"><span className="business-logo">{selectedCrmProspect.companyName.slice(0, 1).toUpperCase()}</span><span><strong>{selectedCrmProspect.companyName}</strong><small>{selectedCrmProspect.campaignName} · {selectedCrmProspect.industry}</small></span><StatusPill status={selectedCrmProspect.pipelineStatus} /></div>}
          <div className="crm-modal-grid">
            <FormGroup><Label>Pipeline status</Label><Input type="select" value={crmDraft.pipelineStatus} onChange={(event) => setCrmDraft({ ...crmDraft, pipelineStatus: event.target.value })}><option value="new">New</option><option value="contacted">Contacted</option><option value="meeting">Meeting</option><option value="proposal">Proposal</option><option value="won">Won</option><option value="lost">Lost</option></Input></FormGroup>
            <FormGroup><Label>Deal value (USD)</Label><Input type="number" min="0" value={crmDraft.dealValue} onChange={(event) => setCrmDraft({ ...crmDraft, dealValue: event.target.value })} /></FormGroup>
            <FormGroup><Label>Contact name</Label><Input value={crmDraft.contactName} onChange={(event) => setCrmDraft({ ...crmDraft, contactName: event.target.value })} /></FormGroup>
            <FormGroup><Label>Contact email</Label><Input type="email" value={crmDraft.contactEmail} onChange={(event) => setCrmDraft({ ...crmDraft, contactEmail: event.target.value })} /></FormGroup>
            <FormGroup><Label>Contact phone</Label><Input value={crmDraft.contactPhone} onChange={(event) => setCrmDraft({ ...crmDraft, contactPhone: event.target.value })} /></FormGroup>
            <FormGroup><Label>Next follow-up</Label><Input type="datetime-local" value={crmDraft.nextFollowUpAt} onChange={(event) => setCrmDraft({ ...crmDraft, nextFollowUpAt: event.target.value })} /></FormGroup>
          </div>
          <FormGroup><Label>Notes</Label><Input type="textarea" rows={3} value={crmDraft.notes} onChange={(event) => setCrmDraft({ ...crmDraft, notes: event.target.value })} /></FormGroup>
          {(crmDraft.pipelineStatus === "won" || crmDraft.pipelineStatus === "lost") && <FormGroup><Label>Outcome</Label><Input type="textarea" rows={2} placeholder={crmDraft.pipelineStatus === "won" ? "What closed the deal?" : "Why was this opportunity lost?"} value={crmDraft.outcome} onChange={(event) => setCrmDraft({ ...crmDraft, outcome: event.target.value })} /></FormGroup>}
          <div className="crm-log-activity"><strong>Log contact or event</strong><div className="crm-modal-grid"><FormGroup><Label>Type</Label><Input type="select" value={crmActivity.type} onChange={(event) => setCrmActivity({ ...crmActivity, type: event.target.value })}><option value="call">Call</option><option value="email">Email</option><option value="meeting">Meeting</option><option value="proposal">Proposal</option><option value="note">Note</option></Input></FormGroup><FormGroup><Label>Event date</Label><Input type="datetime-local" value={crmActivity.occurredAt} onChange={(event) => setCrmActivity({ ...crmActivity, occurredAt: event.target.value })} /></FormGroup></div><FormGroup><Label>Summary</Label><Input value={crmActivity.subject} onChange={(event) => setCrmActivity({ ...crmActivity, subject: event.target.value })} /></FormGroup><FormGroup><Label>Details</Label><Input type="textarea" rows={2} value={crmActivity.body} onChange={(event) => setCrmActivity({ ...crmActivity, body: event.target.value })} /></FormGroup><Button outline className="secondary-button" onClick={logCrmActivity} disabled={busy || !crmActivity.subject.trim()}><Plus size={14} /> Log activity</Button></div>
          {selectedCrmProspect && selectedCrmProspect.activities.length > 0 && <div className="crm-history"><strong>Activity history</strong>{selectedCrmProspect.activities.map((activity) => <div className="crm-history-item" key={activity.id}><span className={`crm-activity-icon ${activity.type}`} /><span><strong>{activity.subject}</strong>{activity.body && <small>{activity.body}</small>}<time>{new Date(activity.occurredAt).toLocaleString()}</time></span></div>)}</div>}
        </ModalBody>
        <ModalFooter><Button color="link" className="cancel-button" onClick={() => setCrmOpen(false)}>Cancel</Button><Button className="primary-button" onClick={saveCrmProspect} disabled={busy || !selectedCrmLeadId}>{busy ? "Saving…" : "Save prospect"}</Button></ModalFooter>
      </Modal>
      <Modal isOpen={campaignOpen} toggle={() => setCampaignOpen(false)} centered scrollable size="lg" className="campaign-modal">
        <ModalHeader toggle={() => setCampaignOpen(false)}><span className="modal-kicker">CAMPAIGN SETUP</span><strong>Discover & audit businesses</strong><small>Choose your prospect criteria and control audit depth.</small></ModalHeader>
        <Form onSubmit={createCampaign}>
          <ModalBody>
            <div className="form-section-title">Discovery criteria <span>Google Places</span></div>
            <div className="form-row-grid">
              <FormGroup><Label for="industry">Industry or business type</Label><Input id="industry" required maxLength={100} placeholder="e.g. dental clinics" value={form.industry} onChange={(event) => setForm({ ...form, industry: event.target.value })} /></FormGroup>
              <FormGroup><Label for="location">Target location</Label><Input id="location" required maxLength={120} placeholder="e.g. Austin, Texas" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} /></FormGroup>
            </div>
            <div className="form-row-grid thirds">
              <FormGroup><Label for="lead-count">Businesses to discover</Label><Input id="lead-count" type="number" min="1" max="100" value={form.requestedLeads} onChange={(event) => setForm({ ...form, requestedLeads: Number(event.target.value) })} /><div className="form-hint">Up to 100 per campaign</div></FormGroup>
              <FormGroup><Label for="rating">Minimum Google rating</Label><Input id="rating" type="select" value={form.minRating} onChange={(event) => setForm({ ...form, minRating: Number(event.target.value) })}><option value="0">Any rating</option><option value="3">3.0+</option><option value="4">4.0+</option><option value="4.5">4.5+</option></Input><div className="form-hint">Unrated listings are retained.</div></FormGroup>
              <FormGroup><Label for="concurrency">Audit concurrency</Label><Input id="concurrency" type="select" value={form.concurrency} onChange={(event) => setForm({ ...form, concurrency: Number(event.target.value) })}><option value="1">1 website at a time</option><option value="2">2 websites at a time</option><option value="3">3 websites at a time</option><option value="5">5 websites at a time</option></Input><div className="form-hint">Controls simultaneous website requests.</div></FormGroup>
            </div>
            <div className="form-row-grid audit-config">
              <FormGroup><Label for="audit-depth">Audit depth</Label><Input id="audit-depth" type="select" value={form.auditDepth} onChange={(event) => setForm({ ...form, auditDepth: event.target.value as "standard" | "deep" })}><option value="standard">Standard · 2 link levels</option><option value="deep">Deep · 4 link levels</option></Input><div className="form-hint">Page limit also caps the crawl.</div></FormGroup>
              <FormGroup><Label for="page-limit">Maximum pages per website</Label><Input id="page-limit" type="select" value={form.pageLimit} onChange={(event) => setForm({ ...form, pageLimit: Number(event.target.value) })}><option value="1">1 page · homepage only</option><option value="3">3 pages</option><option value="5">5 pages</option><option value="10">10 pages</option><option value="20">20 pages</option></Input></FormGroup>
              <div className="provider-notice"><ShieldCheck size={17} /><span>Only same-domain pages are crawled. Non-public destinations, non-standard ports, and oversized responses are blocked.</span></div>
            </div>
            <div className="form-section-title enrich-title">Report data sources <span>Optional provider enrichment</span></div>
            <div className="enrichment-options">
              <label className="enrichment-option"><Input type="checkbox" checked={form.includeSeoData} onChange={(event) => setForm({ ...form, includeSeoData: event.target.checked })} /><span><strong>Keyword, competitor & backlink datasets</strong><small>DataForSEO · up to 10 paid API tasks per eligible website when configured</small></span><span className={`integration-tag ${providerStatus.dataForSeo ? "connected" : ""}`}>{providerStatus.dataForSeo ? "CONNECTED" : "NOT CONFIGURED"}</span></label>
              <label className="enrichment-option"><Input type="checkbox" checked={form.includePageSpeed} onChange={(event) => setForm({ ...form, includePageSpeed: event.target.checked })} /><span><strong>Mobile & desktop PageSpeed Insights</strong><small>Two Lighthouse lab requests per eligible website when configured</small></span><span className={`integration-tag ${providerStatus.pageSpeed ? "connected" : ""}`}>{providerStatus.pageSpeed ? "CONNECTED" : "NOT CONFIGURED"}</span></label>
            </div>
            <div className="cost-note"><CircleAlert size={15} /><span>DataForSEO charges per task and PageSpeed Insights has quota limits. Disabled or unconfigured providers are skipped; missing data is never invented. Check provider pricing before large campaigns.</span></div>
          </ModalBody>
          <ModalFooter>
            <Button color="link" className="cancel-button" type="button" onClick={() => setCampaignOpen(false)}>Cancel</Button>
            <Button className="primary-button" type="submit" disabled={busy || !providerStatus.leadDiscovery}>{busy ? <><Spinner size="sm" /> Starting…</> : <><Plus size={15} /> Start discovery & audits</>}</Button>
          </ModalFooter>
        </Form>
      </Modal>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, sub, tone }: { icon: typeof Activity; label: string; value: string | number; sub: string; tone: string }) {
  return <div className="metric-card"><div className={`metric-icon ${tone}`}><Icon size={18} /></div><div className="metric-label">{label}</div><div className="metric-value">{value}</div><div className="metric-sub">{sub}</div></div>;
}
function PanelHeader({ title, subtitle, trailing }: { title: string; subtitle: string; trailing?: React.ReactNode }) {
  return <div className="panel-header"><div><h2>{title}</h2><p>{subtitle}</p></div>{trailing}</div>;
}
function EmptyChart({ icon: Icon, title, text, action }: { icon: typeof Activity; title: string; text: string; action?: React.ReactNode }) {
  return <div className="empty-state"><span className="empty-icon"><Icon size={20} /></span><strong>{title}</strong><p>{text}</p>{action}</div>;
}
function DraftFieldEditor({ label, value, onChange, multiline = false }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean }) {
  return <label className="outreach-field"><span>{label}</span><Input type={multiline ? "textarea" : "text"} value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}
function SummaryItem({ icon: Icon, title, value }: { icon: typeof Activity; title: string; value: number }) {
  return <div className="summary-item"><span className="summary-icon"><Icon size={17} /></span><span><small>{title}</small><strong>{value}</strong></span></div>;
}
function ProviderChip({ label, configured }: { label: string; configured: boolean }) {
  return <span className={`provider-chip ${configured ? "connected" : ""}`}><span />{label}<strong>{configured ? "Ready" : "Not set up"}</strong></span>;
}
function StatusPill({ status }: { status: string }) {
  const label = statusLabel(status);
  return <span className={`status-pill ${status}`}><span />{label}</span>;
}
function ScoreBadge({ score }: { score: number | null }) {
  return score === null ? <span className="score-badge neutral">—</span> : <span className={`score-badge ${scoreColor(score)}`}>{score}</span>;
}
function rate(numerator: number | undefined, denominator: number | undefined) {
  if (!numerator || !denominator) return "0%";
  return `${Math.round((numerator / denominator) * 100)}%`;
}
function eventLabel(value: string) {
  return value === "positive_reply" ? "Positive reply" : value.charAt(0).toUpperCase() + value.slice(1);
}
function PriorityBadge({ qualification }: { qualification: LeadQualification | null }) {
  if (!qualification) return <span className="priority-badge unknown">Pending</span>;
  const label = qualification.priority === "high" ? "High priority" : qualification.priority === "promising" ? "Promising" : "Lower";
  return <span className={`priority-badge ${qualification.priority}`} title={`Priority score ${qualification.score}/100 · need ${qualification.needScore}/100 · opportunity ${qualification.opportunityScore}/100`}>
    <strong>{qualification.score}</strong><span>{label}</span>
  </span>;
}
function ReportTable({ reports, compact = false, selected, onSelect }: { reports: ReportSummary[]; compact?: boolean; selected: string[]; onSelect: (id: string) => void }) {
  return <div className="table-responsive"><Table className={`data-table report-table ${compact ? "compact" : ""}`} responsive={false}>
    <thead><tr><th className="select-col"><span className="visually-hidden">Select</span></th><th>BUSINESS</th><th>SEO PRIORITY</th><th>SEO HEALTH</th><th>CRITICAL</th><th>AI INSIGHTS</th><th>STATUS</th><th>AUDIT DATE</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
    <tbody>{reports.map((report) => {
      const ready = report.status === "complete" || report.status === "partial";
      return <tr key={report.id}>
        <td><Input type="checkbox" aria-label={`Select ${report.companyName}`} checked={selected.includes(report.id)} onChange={() => onSelect(report.id)} disabled={!ready} /></td>
        <td><Link href={`/reports/${report.id}`} className="business-link"><span className="business-logo">{report.companyName.slice(0, 1).toUpperCase()}</span><span><strong>{report.companyName}</strong><small>{report.website || "Website unavailable"}</small></span></Link></td>
        <td><PriorityBadge qualification={report.qualification} /></td>
        <td><ScoreBadge score={report.score} /></td>
        <td><span className={report.criticalCount ? "critical-count" : "muted-count"}>{report.criticalCount}</span></td>
        <td><span className={`ai-label ${report.aiStatus === "complete" ? "available" : ""}`}><Sparkles size={13} />{report.aiStatus === "complete" ? "Ready" : report.aiStatus === "failed" ? "Failed" : "Not configured"}</span></td>
        <td><StatusPill status={report.status} /></td>
        <td>{formatDate(report.auditDate)}</td>
        <td className="action-cell">{ready ? <><Link href={`/reports/${report.id}`} className="row-action" aria-label={`Preview ${report.companyName} report`}><ArrowUpRight size={16} /></Link><a href={`/api/reports/${report.id}/pdf`} className="row-action" aria-label={`Download ${report.companyName} PDF`}><ArrowDownToLine size={16} /></a></> : <LoaderCircle size={16} className="loading-icon" />}</td>
      </tr>;
    })}</tbody>
  </Table></div>;
}
