"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowDownToLine, ArrowLeft, ArrowUpRight, CheckCircle2, CircleAlert,
  Clock3, ExternalLink, LoaderCircle, RefreshCw, ShieldCheck, Sparkles,
} from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ResponsiveContainer,
  Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis,
} from "recharts";
import { Alert, Badge, Button, Progress } from "reactstrap";
import type { AuditFinding, SeoReport } from "@/lib/types";

type PendingReport = { status: string; error: string | null };

const severityOrder = ["critical", "high", "medium", "low"] as const;
const severityColors = { critical: "#bd4b48", high: "#d1813e", medium: "#d2a43a", low: "#4384a2" };

export default function ReportPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [report, setReport] = useState<SeoReport | null>(null);
  const [pending, setPending] = useState<PendingReport | null>(null);
  const [error, setError] = useState("");
  const [rerunning, setRerunning] = useState(false);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch(`/api/reports/${id}`, { cache: "no-store" });
      const result = await response.json();
      if (response.status === 202 || response.status === 422) {
        setPending(result);
        setReport(null);
        if (response.status === 422) setError(result.error || "This audit failed.");
        return;
      }
      if (!response.ok) throw new Error(result.error || "Unable to load this report.");
      setReport(result);
      setPending(null);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load this report.");
    }
  }, [id]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 5000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function rerunAudit() {
    setRerunning(true);
    setError("");
    try {
      const response = await fetch(`/api/reports/${id}/rerun`, { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not queue this audit.");
      setNotice("The website audit has been queued. This report will update automatically.");
      setPending({ status: "queued", error: null });
      setReport(null);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not queue this audit.");
    } finally {
      setRerunning(false);
    }
  }

  if (error && !report && !pending) {
    return <div className="report-loading"><Alert color="danger"><CircleAlert size={17} /> {error}</Alert><Link href="/" className="back-link"><ArrowLeft size={15} /> Back to workspace</Link></div>;
  }
  if (!report) {
    return <div className="report-loading">
      <div className="loading-mark">{pending?.status === "failed" ? <CircleAlert size={24} /> : <LoaderCircle size={24} className="spin" />}</div>
      <h1>{pending?.status === "failed" ? "Audit could not be completed" : "Preparing your SEO report"}</h1>
      <p>{pending?.status === "failed" ? pending.error : "The campaign is verifying the website and collecting page-level evidence. This page refreshes automatically."}</p>
      {pending?.status === "failed" && <Button className="primary-button" onClick={() => void rerunAudit()} disabled={rerunning}>{rerunning ? <LoaderCircle size={15} /> : <RefreshCw size={15} />} Retry audit</Button>}
      <Link href="/" className="back-link"><ArrowLeft size={15} /> Back to workspace</Link>
    </div>;
  }

  const severityCounts = severityOrder.map((severity) => ({
    severity,
    count: report.findings.filter((finding) => finding.severity === severity).length,
    color: severityColors[severity],
  }));
  const { seoDatasets, performance } = report.evidence;
  const scoreTone = report.score >= 80 ? "good" : report.score >= 55 ? "watch" : "poor";
  const auditDate = new Date(report.auditDate).toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" });

  return (
    <div className="report-shell">
      <header className="report-topbar">
        <Link href="/" className="report-brand"><span className="brand-mark"><CheckCircle2 size={18} /></span><strong>united</strong><span>SEO INTELLIGENCE</span></Link>
        <div className="report-top-actions">
          <Button outline className="secondary-button" onClick={() => void rerunAudit()} disabled={rerunning}><RefreshCw size={15} className={rerunning ? "spin" : ""} /> Re-run audit</Button>
          <a className="primary-button button-link" href={`/api/reports/${report.id}/pdf`}><ArrowDownToLine size={15} /> Download PDF</a>
        </div>
      </header>
      <main className="report-content">
        <Link href="/" className="back-link"><ArrowLeft size={15} /> All reports</Link>
        {error && <Alert color="danger" className="status-alert"><CircleAlert size={17} />{error}</Alert>}
        {notice && <Alert color="success" className="status-alert"><CheckCircle2 size={17} />{notice}</Alert>}

        <section className="report-cover">
          <div className="cover-main">
            <div className="eyebrow">WEBSITE SEO AUDIT <span>·</span> {auditDate}</div>
            <h1>{report.companyName}</h1>
            <a className="cover-website" href={report.website} target="_blank" rel="noreferrer">{report.website} <ExternalLink size={14} /></a>
            <p className="cover-summary">{report.executiveSummary}</p>
            <div className="cover-meta"><span><ShieldCheck size={15} /> {report.evidence.pagesAudited} pages reviewed</span><span><Clock3 size={15} /> {report.evidence.avgResponseMs} ms avg response</span><span><Sparkles size={15} /> {report.aiStatus === "complete" ? "AI analysis complete" : report.aiStatus === "failed" ? "AI analysis failed" : "AI not configured"}</span></div>
          </div>
          <div className={`health-score ${scoreTone}`}><span>SEO HEALTH</span><strong>{report.score}</strong><small>out of 100</small><div className="score-track"><Progress value={report.score} /></div><small>Measured audit score</small></div>
        </section>

        <div className="report-insight-bar">
          <CircleAlert size={17} />
          <p><strong>Interpretation:</strong> This score is the equal-weight mean of five measured audit categories. It does not represent search rankings, organic traffic, or predicted business results.</p>
          <span>METHOD V1.0</span>
        </div>

        <section className="report-card qualification-card">
          <div className="report-section-heading">
            <div><div className="eyebrow">LEAD QUALIFICATION</div><h2>SEO service-fit priority</h2><p>Ranks measured SEO need alongside evidence that useful work can be identified.</p></div>
            <span className={`priority-badge large ${report.qualification.priority}`}><strong>{report.qualification.score}</strong><span>{report.qualification.priority === "high" ? "High priority" : report.qualification.priority === "promising" ? "Promising" : "Lower priority"}</span></span>
          </div>
          <div className="qualification-score-grid">
            <div className="qualification-score"><div><strong>SEO need</strong><span>{report.qualification.needScore}/100</span></div><Progress value={report.qualification.needScore} /><ul>{report.qualification.needSignals.map((signal) => <li key={signal}>{signal}</li>)}</ul></div>
            <div className="qualification-score"><div><strong>Opportunity evidence</strong><span>{report.qualification.opportunityScore}/100</span></div><Progress value={report.qualification.opportunityScore} /><ul>{report.qualification.opportunitySignals.map((signal) => <li key={signal}>{signal}</li>)}</ul></div>
          </div>
          <div className="qualification-limitations"><strong>Interpret with care</strong>{report.qualification.limitations.map((limitation) => <span key={limitation}>{limitation}</span>)}</div>
        </section>

        <section className="report-analysis-grid">
          <div className="report-card category-card">
            <div className="report-section-heading"><div><h2>Category performance</h2><p>Scores from checks on the pages audited</p></div><Badge className="subtle-badge">{report.evidence.pagesAudited} pages</Badge></div>
            <div className="category-chart">
              <ResponsiveContainer width="100%" height={245}>
                <BarChart data={report.categoryScores} layout="vertical" margin={{ top: 4, right: 22, left: 5, bottom: 0 }} barSize={15}>
                  <CartesianGrid strokeDasharray="3 5" horizontal={false} stroke="#e9eef2" />
                  <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fill: "#748395", fontSize: 10 }} />
                  <YAxis type="category" dataKey="category" width={110} tickLine={false} axisLine={false} tick={{ fill: "#526274", fontSize: 10 }} />
                  <Tooltip formatter={(value) => [`${value}/100`, "Score"]} contentStyle={{ border: "1px solid #e2e9ee", borderRadius: 8 }} />
                  <Bar dataKey="score" radius={[0, 4, 4, 0]}>{report.categoryScores.map((category) => <Cell key={category.category} fill={category.score >= 80 ? "#20867d" : category.score >= 55 ? "#d3a23d" : "#c56e55"} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="score-method"><strong>Scoring methodology</strong><span>Equal-weight category mean; the underlying checks and thresholds are stated in the report methodology.</span></div>
          </div>
          <div className="report-card severity-card">
            <div className="report-section-heading"><div><h2>Issue severity</h2><p>{report.findings.length} issue types across the crawl</p></div><CircleAlert size={17} className="section-icon" /></div>
            {report.findings.length ? <div className="severity-chart">
              <ResponsiveContainer width="100%" height={170}>
                <BarChart data={severityCounts} margin={{ top: 6, right: 5, left: -18, bottom: 0 }} barSize={27}>
                  <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#e9eef2" />
                  <XAxis dataKey="severity" tickLine={false} axisLine={false} tick={{ fill: "#748395", fontSize: 10 }} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#748395", fontSize: 10 }} />
                  <Tooltip contentStyle={{ border: "1px solid #e2e9ee", borderRadius: 8 }} />
                  <Bar dataKey="count" name="Issue types" radius={[4, 4, 0, 0]}>{severityCounts.map((item) => <Cell key={item.severity} fill={item.color} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="severity-legend">{severityCounts.map((item) => <span key={item.severity}><i style={{ background: item.color }} />{item.severity}<strong>{item.count}</strong></span>)}</div>
            </div> : <div className="no-findings"><CheckCircle2 size={25} /><strong>No issues found in included checks</strong><span>Coverage is limited to the pages and checks documented in this report.</span></div>}
          </div>
        </section>

        <section className="report-card dataset-card">
          <div className="report-section-heading"><div><div className="eyebrow">SEARCH VISIBILITY</div><h2>Organic keywords & opportunities</h2><p>Provider-reported Google keyword data for {seoDatasets.location} · {seoDatasets.language}</p></div><ProviderStatusBadge status={seoDatasets.status.status} /></div>
          {seoDatasets.status.error && <div className="provider-error">{seoDatasets.status.error}</div>}
          {seoDatasets.rankedKeywords.length > 0 && <div className="dataset-subsection">
            <h3>Keywords currently ranked for this domain <span>{seoDatasets.rankedKeywords.length} returned</span></h3>
            <DatasetKeywordTable rows={seoDatasets.rankedKeywords} showPosition />
          </div>}
          {seoDatasets.keywordIdeas.length > 0 && <div className="dataset-subsection">
            <h3>Related keyword ideas <span>Seed: {seoDatasets.seedKeyword || "industry"}</span></h3>
            <DatasetKeywordTable rows={seoDatasets.keywordIdeas} showPosition={false} />
          </div>}
          {seoDatasets.rankedKeywords.length === 0 && seoDatasets.keywordIdeas.length === 0 && <ProviderEmpty text={seoDatasets.status.status === "not_configured" ? "Configure DataForSEO credentials to retrieve keyword rankings and opportunity ideas." : seoDatasets.status.status === "skipped" ? "Keyword datasets were disabled for this campaign." : "The provider returned no keyword rows for this domain and location."} />}
        </section>

        <section className="report-card dataset-card">
          <div className="report-section-heading"><div><div className="eyebrow">DOMAIN OVERVIEW</div><h2>Estimated organic & paid search</h2><p>DataForSEO estimates for {seoDatasets.location}; these are not Semrush-reported figures</p></div><ProviderStatusBadge status={seoDatasets.status.status} /></div>
          <div className="overview-metrics">
            <DataMetric label="Est. organic monthly traffic" value={seoDatasets.organicOverview.estimatedMonthlyTraffic} />
            <DataMetric label="Organic ranking keywords" value={seoDatasets.organicOverview.rankingKeywords} />
            <DataMetric label="Est. organic traffic cost" value={seoDatasets.organicOverview.estimatedTrafficCost} prefix="$" />
            <DataMetric label="Est. paid monthly traffic" value={seoDatasets.paidOverview.estimatedMonthlyTraffic} />
            <DataMetric label="Paid ranking keywords" value={seoDatasets.paidOverview.rankingKeywords} />
            <DataMetric label="Est. paid traffic cost" value={seoDatasets.paidOverview.estimatedTrafficCost} prefix="$" />
          </div>
          {seoDatasets.historicalTraffic.length > 0 ? <div className="dataset-subsection">
            <h3>Estimated search traffic trend <span>Monthly · {seoDatasets.historicalTraffic.length} data points</span></h3>
            <div className="trend-chart">
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={seoDatasets.historicalTraffic.map((point) => ({
                  ...point,
                  monthLabel: new Date(Date.UTC(point.year, point.month - 1, 1)).toLocaleDateString(undefined, { month: "short", year: "2-digit" }),
                }))} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#e9eef2" />
                  <XAxis dataKey="monthLabel" tickLine={false} axisLine={false} tick={{ fill: "#748395", fontSize: 9 }} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#748395", fontSize: 9 }} />
                  <Tooltip contentStyle={{ border: "1px solid #e2e9ee", borderRadius: 8 }} />
                  <Legend />
                  <Line type="monotone" dataKey="organicTraffic" name="Est. organic traffic" stroke="#197c76" strokeWidth={2} dot={false} connectNulls />
                  <Line type="monotone" dataKey="paidTraffic" name="Est. paid traffic" stroke="#437eae" strokeWidth={2} dot={false} connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div> : <ProviderEmpty text="No historical traffic points were returned for this domain and location." />}
          {seoDatasets.keywordPositionDistribution.length > 0 && <div className="dataset-subsection">
            <h3>Organic keyword position distribution</h3>
            <div className="trend-chart">
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={seoDatasets.keywordPositionDistribution} margin={{ top: 5, right: 12, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#e9eef2" />
                  <XAxis dataKey="range" tickLine={false} axisLine={false} tick={{ fill: "#748395", fontSize: 9 }} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#748395", fontSize: 9 }} />
                  <Tooltip contentStyle={{ border: "1px solid #e2e9ee", borderRadius: 8 }} />
                  <Bar dataKey="count" name="Ranking keywords" fill="#197c76" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>}
          <div className="coverage-note">
            <strong>Provider coverage limits</strong>
            <span>DataForSEO estimates are not equivalent to Semrush metrics. It does not provide these requested Semrush sections through this integration:</span>
            <ul>{seoDatasets.unavailableSemrushSections.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        </section>

        <section className="dataset-grid">
          <div className="report-card dataset-card">
            <div className="report-section-heading"><div><div className="eyebrow">COMPETITIVE LANDSCAPE</div><h2>Organic search competitors</h2><p>Domains overlapping in the selected Google location</p></div><ProviderStatusBadge status={seoDatasets.status.status} /></div>
            {seoDatasets.competitors.length > 0 ? <>
              <div className="competitor-map">
                <ResponsiveContainer width="100%" height={220}>
                  <ScatterChart margin={{ top: 12, right: 18, bottom: 10, left: 2 }}>
                    <CartesianGrid strokeDasharray="3 5" stroke="#e9eef2" />
                    <XAxis type="number" dataKey="organicKeywords" name="Ranking keywords" tick={{ fill: "#748395", fontSize: 8 }} label={{ value: "Organic ranking keywords", position: "insideBottom", offset: -3, fontSize: 9, fill: "#748395" }} />
                    <YAxis type="number" dataKey="organicTrafficEstimate" name="Est. organic traffic" tick={{ fill: "#748395", fontSize: 8 }} width={45} />
                    <ZAxis range={[50, 50]} />
                    <Tooltip cursor={{ strokeDasharray: "3 3" }} contentStyle={{ border: "1px solid #e2e9ee", borderRadius: 8 }} />
                    <Scatter name="Competitors" data={seoDatasets.competitors} fill="#437eae" />
                    <Scatter name="Audited domain" data={[{ domain: report.website, organicKeywords: seoDatasets.organicOverview.rankingKeywords, organicTrafficEstimate: seoDatasets.organicOverview.estimatedMonthlyTraffic }]} fill="#197c76" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              <div className="table-responsive"><table className="dataset-table"><thead><tr><th>DOMAIN</th><th>KEYWORD OVERLAP</th><th>RANKING KEYWORDS</th><th>EST. ORGANIC TRAFFIC</th></tr></thead><tbody>{seoDatasets.competitors.map((competitor) => <tr key={competitor.domain}><td><a href={`https://${competitor.domain}`} target="_blank" rel="noreferrer">{competitor.domain}<ExternalLink size={12} /></a></td><td>{formatMetric(competitor.keywordIntersections)}</td><td>{formatMetric(competitor.organicKeywords)}</td><td>{formatMetric(competitor.organicTrafficEstimate)}</td></tr>)}</tbody></table><p className="dataset-footnote">Traffic values are DataForSEO estimates, not measured analytics. Average positions are not currently supplied by this collection.</p></div>
            </> : <ProviderEmpty text={seoDatasets.status.status === "not_configured" ? "Connect DataForSEO to compare SERP overlap." : "No competitor results were returned for this location."} />}
            {seoDatasets.status.error && <div className="provider-error">{seoDatasets.status.error}</div>}
          </div>
          <div className="report-card dataset-card">
            <div className="report-section-heading"><div><div className="eyebrow">OFF-PAGE SIGNALS</div><h2>Backlink profile</h2><p>Provider summary for the audited domain</p></div><ProviderStatusBadge status={seoDatasets.status.status} /></div>
            {seoDatasets.backlinks ? <div className="backlink-metrics">
              <DataMetric label="Backlinks" value={seoDatasets.backlinks.backlinks} />
              <DataMetric label="Referring domains" value={seoDatasets.backlinks.referringDomains} />
              <DataMetric label="Main domains" value={seoDatasets.backlinks.referringMainDomains} />
              <DataMetric label="Referring IPs" value={seoDatasets.backlinks.referringIps} />
              <DataMetric label="DataForSEO rank" value={seoDatasets.backlinks.domainRank} />
              <DataMetric label="Spam score" value={seoDatasets.backlinks.spamScore} />
            </div> : <ProviderEmpty text={seoDatasets.status.status === "not_configured" ? "Connect DataForSEO to retrieve backlink counts." : "No backlink summary was returned for this domain."} />}
            {seoDatasets.backlinks && Object.keys(seoDatasets.backlinks.linkTypes).length > 0 && <div className="dataset-subsection">
              <h3>Backlink types</h3>
              <div className="backlink-type-list">{Object.entries(seoDatasets.backlinks.linkTypes).map(([type, count]) => <span key={type}>{type}<strong>{formatMetric(count)}</strong></span>)}</div>
            </div>}
            {seoDatasets.status.error && <div className="provider-error">{seoDatasets.status.error}</div>}
            <p className="dataset-footnote">Backlink counts and rank are third-party provider metrics; they do not establish link quality or Google rankings.</p>
            {seoDatasets.topBacklinks.length > 0 && <ProviderTable title="Top backlinks" headers={["REFERRING PAGE", "ANCHOR", "TARGET PAGE", "LINK"]} rows={seoDatasets.topBacklinks.map((item) => [item.referringPageTitle || item.referringDomain, item.anchor || "—", item.targetUrl, item.dofollow === null ? "—" : item.dofollow ? "Follow" : "Nofollow"])} />}
            {seoDatasets.topAnchors.length > 0 && <ProviderTable title="Top backlink anchors" headers={["ANCHOR", "BACKLINKS", "REFERRING DOMAINS", "SPAM SCORE"]} rows={seoDatasets.topAnchors.map((item) => [item.anchor, formatMetric(item.backlinks), formatMetric(item.referringDomains), formatMetric(item.spamScore)])} />}
            {seoDatasets.topReferringDomains.length > 0 && <ProviderTable title="Top referring domains" headers={["DOMAIN", "BACKLINKS", "DOMAIN RANK", "REFERRING IPs"]} rows={seoDatasets.topReferringDomains.map((item) => [item.domain, formatMetric(item.backlinks), formatMetric(item.rank), formatMetric(item.referringIps)])} />}
            {seoDatasets.topIndexedPages.length > 0 && <ProviderTable title="Top pages by backlinks" headers={["PAGE", "BACKLINKS", "REFERRING DOMAINS", "RANK"]} rows={seoDatasets.topIndexedPages.map((item) => [item.title ? `${item.title} · ${item.url}` : item.url, formatMetric(item.backlinks), formatMetric(item.referringDomains), formatMetric(item.rank)])} />}
          </div>
        </section>

        <section className="report-card dataset-card pagespeed-card">
          <div className="report-section-heading"><div><div className="eyebrow">SITE EXPERIENCE</div><h2>PageSpeed & Core Web Vitals</h2><p>Google PageSpeed Insights Lighthouse lab scores and CrUX field data where available</p></div><ProviderStatusBadge status={performance.status.status} /></div>
          {performance.status.error && <div className="provider-error">{performance.status.error}</div>}
          {performance.mobile || performance.desktop ? <div className="device-grid">
            {(["mobile", "desktop"] as const).map((deviceName) => {
              const device = performance[deviceName];
              if (!device) return <div className="device-card" key={deviceName}><h3>{deviceName}</h3><ProviderEmpty text="This device test did not return results." /></div>;
              return <div className="device-card" key={deviceName}>
                <div className="device-heading"><h3>{deviceName}</h3><span className="lighthouse-score">{formatMetric(device.performanceScore)}<small>/100</small></span></div>
                <div className="device-metrics">
                  <DataMetric label="Lab LCP" value={device.largestContentfulPaintMs} suffix=" ms" />
                  <DataMetric label="Lab CLS" value={device.cumulativeLayoutShift} decimals={3} />
                  <DataMetric label="TBT" value={device.totalBlockingTimeMs} suffix=" ms" />
                  <DataMetric label="FCP" value={device.firstContentfulPaintMs} suffix=" ms" />
                </div>
                {device.fieldDataAvailable && <div className="field-data">
                  <strong>CrUX field data · {device.fieldData.source === "origin" ? "origin-level" : "page-level"}</strong>
                  <div className="device-metrics">
                    <DataMetric label="Field LCP" value={device.fieldData.largestContentfulPaintMs} suffix=" ms" />
                    <DataMetric label="Field CLS" value={device.fieldData.cumulativeLayoutShift} decimals={3} />
                    <DataMetric label="Field INP" value={device.fieldData.interactionToNextPaintMs} suffix=" ms" />
                  </div>
                </div>}
                {device.opportunities.length > 0 && <div className="opportunity-list"><strong>Lighthouse opportunities</strong>{device.opportunities.slice(0, 3).map((item) => <span key={item.id}>{item.title}{item.savingsMs ? ` · ${Math.round(item.savingsMs)} ms potential savings` : ""}</span>)}</div>}
              </div>;
            })}
          </div> : <ProviderEmpty text={performance.status.status === "not_configured" ? "Set GOOGLE_PAGESPEED_API_KEY to run mobile and desktop Lighthouse tests." : performance.status.status === "skipped" ? "PageSpeed tests were disabled for this campaign." : "PageSpeed Insights returned no usable scores."} />}
          <p className="dataset-footnote">Lighthouse is lab data; CrUX is aggregated real-user field data when available. A missing CrUX result is not a zero score.</p>
        </section>

        {report.aiStatus === "complete" && report.aiInsights.length > 0 && (
          <section className="report-card ai-insight-card">
            <div className="report-section-heading"><div><h2><Sparkles size={17} /> AI opportunity notes</h2><p>Generated from the measured findings shown in this report</p></div><Badge className="ai-badge">EVIDENCE GROUNDED</Badge></div>
            <div className="ai-insight-list">{report.aiInsights.map((insight, index) => <div key={insight}><span>{String(index + 1).padStart(2, "0")}</span><p>{insight}</p></div>)}</div>
          </section>
        )}
        {report.aiStatus === "failed" && <Alert color="warning" className="ai-warning"><Sparkles size={17} /><span>Measured audit findings are available. AI analysis did not complete, so no AI-generated insights are shown. {report.aiError ? `Provider error: ${report.aiError}` : ""}</span></Alert>}

        <section className="findings-section">
          <div className="report-section-heading findings-heading"><div><div className="eyebrow">AUDIT EVIDENCE</div><h2>Findings & recommendations</h2><p>Each observation is linked to audited URLs, measured evidence and a practical next step.</p></div><span className="finding-total">{report.findings.length} findings</span></div>
          {report.findings.length ? <div className="finding-list">{report.findings.map((finding) => <FindingCard key={finding.id} finding={finding} />)}</div> : <div className="report-card no-findings-wide"><CheckCircle2 size={22} /><strong>No issues identified by the automated checks</strong><p>Continue monitoring and expand the audit with authorized keyword, backlink, competitor and browser-performance data sources.</p></div>}
        </section>

        <section className="report-card roadmap-card">
          <div className="report-section-heading"><div><div className="eyebrow">PRIORITIZED NEXT STEPS</div><h2>90-day improvement roadmap</h2><p>Implementation suggestions based on the available evidence.</p></div><span className="panel-tag">30 / 60 / 90 DAYS</span></div>
          <div className="roadmap-grid">{report.roadmap.map((item, index) => <div className="roadmap-step" key={item.timeframe}>
            <div className="roadmap-top"><span className={`roadmap-index index-${index}`}>{String(index + 1).padStart(2, "0")}</span><span>{item.timeframe}</span></div>
            <h3>{item.title}</h3>
            <ul>{item.steps.map((step) => <li key={step}>{step}</li>)}</ul>
            {item.supportingFindingIds.length > 0 && <div className="roadmap-evidence">Linked findings: {item.supportingFindingIds.map((findingId) => findingId.toUpperCase()).join(", ")}</div>}
          </div>)}</div>
        </section>

        <section className="report-card methodology-card">
          <div className="report-section-heading"><div><div className="eyebrow">TRANSPARENCY</div><h2>Sources, coverage & limitations</h2><p>Use the scope information below to interpret results.</p></div><ShieldCheck size={19} className="section-icon" /></div>
          <div className="methodology-grid"><div><strong>Data sources</strong>{report.evidence.dataSources.map((source) => <span key={source}>• {source}</span>)}</div><div><strong>Coverage</strong><span>{report.evidence.pagesAudited} pages were audited (maximum configured: {report.evidence.pageLimit}; {report.evidence.auditDepth} depth).</span><span>Average observed server response: {report.evidence.avgResponseMs} ms.</span><span>Homepage HTML transfer: {report.evidence.homepageBytes.toLocaleString()} bytes.</span></div><div><strong>Limitations</strong>{report.evidence.limitations.map((limitation) => <span key={limitation}>• {limitation}</span>)}</div></div>
          <div className="scoring-checks"><strong>Scoring checks & thresholds</strong>{report.evidence.scoringChecks.map((check) => <span key={check}>• {check}</span>)}</div>
          {report.evidence.crawlFailures.length > 0 && <div className="crawl-failures"><strong>Pages not audited ({report.evidence.crawlFailures.length})</strong>{report.evidence.crawlFailures.map((failure) => <span key={failure.url}>{failure.url} — {failure.error}</span>)}</div>}
        </section>
        <footer className="report-footer"><Link href="/" className="report-brand"><span className="brand-mark"><CheckCircle2 size={16} /></span><strong>united</strong><span>SEO INTELLIGENCE</span></Link><span>Audit generated {auditDate} · Report {report.id.slice(0, 8).toUpperCase()}</span></footer>
      </main>
    </div>
  );
}

function FindingCard({ finding }: { finding: AuditFinding }) {
  return <article className="report-card finding-card">
    <div className="finding-top"><div><span className={`severity-tag ${finding.severity}`}>{finding.severity}</span><span className="finding-category">{finding.category}</span></div><span className="finding-id">{finding.id.toUpperCase()}</span></div>
    <h3>{finding.title}</h3>
    <div className="finding-details">
      <div><strong>Evidence</strong><p>{finding.evidence}</p></div>
      <div><strong>Why it matters</strong><p>{finding.whyItMatters}</p></div>
      <div><strong>Recommended action</strong><p>{finding.recommendation}</p></div>
    </div>
    <details className="affected-urls"><summary>Affected URLs <span>{finding.affectedUrls.length}</span></summary><div>{finding.affectedUrls.map((url) => <a key={url} href={url} target="_blank" rel="noreferrer">{url}<ArrowUpRight size={13} /></a>)}</div></details>
  </article>;
}

function formatMetric(value: number | null, decimals = 0): string {
  return value === null ? "—" : value.toLocaleString(undefined, { maximumFractionDigits: decimals });
}
function ProviderStatusBadge({ status }: { status: string }) {
  const labels: Record<string, string> = { complete: "DATA RECEIVED", not_configured: "NOT CONFIGURED", no_data: "NO DATA", failed: "PROVIDER ERROR", skipped: "DISABLED" };
  return <span className={`integration-tag ${status === "complete" ? "connected" : ""}`}>{labels[status] ?? status.toUpperCase()}</span>;
}
function ProviderEmpty({ text }: { text: string }) {
  return <div className="provider-empty"><span>{text}</span></div>;
}
function DataMetric({ label, value, suffix = "", prefix = "", decimals = 0 }: { label: string; value: number | null; suffix?: string; prefix?: string; decimals?: number }) {
  return <div className="data-metric"><span>{label}</span><strong>{value === null ? "—" : `${prefix}${value.toLocaleString(undefined, { maximumFractionDigits: decimals })}${suffix}`}</strong></div>;
}
function DatasetKeywordTable({ rows, showPosition }: { rows: SeoReport["evidence"]["seoDatasets"]["rankedKeywords"]; showPosition: boolean }) {
  return <div className="table-responsive"><table className="dataset-table"><thead><tr><th>KEYWORD</th>{showPosition && <th>POSITION</th>}<th>MONTHLY SEARCH VOLUME</th>{showPosition && <><th>EST. TRAFFIC</th><th>TRAFFIC SHARE</th></>}<th>CPC (USD)</th><th>COMPETITION</th></tr></thead><tbody>{rows.slice(0, 10).map((row) => <tr key={`${row.keyword}-${row.position ?? "idea"}`}><td>{row.keyword}</td>{showPosition && <td>{formatMetric(row.position)}</td>}<td>{formatMetric(row.searchVolume)}</td>{showPosition && <><td>{formatMetric(row.estimatedTraffic)}</td><td>{row.trafficSharePercent === null ? "—" : `${formatMetric(row.trafficSharePercent, 2)}%`}</td></>}<td>{row.cpc === null ? "—" : `$${formatMetric(row.cpc, 2)}`}</td><td>{row.competition === null ? "—" : formatMetric(row.competition, 2)}</td></tr>)}</tbody></table><p className="dataset-footnote">Search volume, CPC and competition are provider estimates for the configured location, not guaranteed demand or rankings. Per-keyword estimated traffic is shown only when supplied.</p></div>;
}

function ProviderTable({ title, headers, rows }: { title: string; headers: string[]; rows: string[][] }) {
  return <div className="dataset-subsection"><h3>{title}<span>Provider sample</span></h3><div className="table-responsive"><table className="dataset-table"><thead><tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={`${title}-${index}`}>{row.map((cell, cellIndex) => <td key={`${title}-${index}-${cellIndex}`}>{cell}</td>)}</tr>)}</tbody></table></div></div>;
}
