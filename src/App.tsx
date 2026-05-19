import { useEffect, useMemo, useRef, useState } from "react";
import {
  Mail,
  RefreshCw,
  Search,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  Send,
  UserPlus,
  CheckCircle2,
  Inbox,
  Folder,
  Paperclip,
  AlertCircle,
  Sparkles,
  Clock,
  ShieldCheck,
  Ban,
} from "lucide-react";

type Priority = "high" | "medium" | "low";
type Status = "pending" | "complete";
type AttachmentCategory = "contract" | "invoice" | "report" | "other";

type Attachment = {
  id: string;
  name: string;
  category: AttachmentCategory;
  size: string;
  path: string;
};

type Email = {
  id: string;
  messageId: string;
  from: string;
  fromName: string;
  to: string;
  cc: string;
  subject: string;
  body: string;
  receivedAt: string;
  priority: Priority;
  status: Status;
  assignedTo: string;
  assignedBy: string | null;
  isAssigned: boolean;
  aiTask: string;
  aiSuggestedReply: string;
  attachments: Attachment[];
  superseded?: boolean;
  supersededNote?: string;
};

type FilterKey = "all" | "high" | "medium" | "low" | "assigned" | "complete";

const initialEmails: Email[] = [
  {
    id: "1",
    messageId: "msg-001",
    from: "james.carter@clientco.com",
    fromName: "James Carter",
    to: "mhickey@sterlingtrustees.com",
    cc: "",
    subject: "Contract renewal — please review and sign by Friday",
    body: `Dear Michael,\n\nI hope this message finds you well. I am writing to follow up on the contract renewal for the Sterling Trust account. The current agreement expires on May 31st and we need your signature before the end of this week to avoid any interruption in service.\n\nI have attached the updated contract for your review. Please pay particular attention to clause 4.2 which has been amended.\n\nKind regards,\nJames Carter\nClient Relations Director`,
    receivedAt: "2026-05-19T09:14:00",
    priority: "high",
    status: "pending",
    assignedTo: "mhickey@sterlingtrustees.com",
    assignedBy: "sarah.jones@sterlingtrustees.com",
    isAssigned: true,
    aiTask: "Review and sign contract renewal before Friday May 31st",
    aiSuggestedReply:
      "Dear James,\n\nThank you for your email. I have reviewed the contract renewal and will arrange for the signature before Friday. I will pay particular attention to clause 4.2 as mentioned.\n\nBest regards,\nMichael Hickey",
    attachments: [
      {
        id: "att-1",
        name: "2026-05-19_JamesCarter_Contract.pdf",
        category: "contract",
        size: "2.4 MB",
        path: "/pdfs/contracts/2026-05-19_JamesCarter_Contract.pdf",
      },
    ],
  },
  {
    id: "2",
    messageId: "msg-002",
    from: "accounts@supplierltd.com",
    fromName: "Accounts Team",
    to: "mhickey@sterlingtrustees.com",
    cc: "",
    subject: "Invoice #4521 overdue — immediate attention required",
    body: `Dear Sir/Madam,\n\nThis is a reminder that Invoice #4521 for £12,450 remains outstanding and is now 14 days overdue. Payment was due on May 5th 2026.\n\nPlease arrange payment immediately to avoid late fees and service suspension.\n\nAccounts Department\nSupplier Ltd`,
    receivedAt: "2026-05-19T08:30:00",
    priority: "high",
    status: "pending",
    assignedTo: "mhickey@sterlingtrustees.com",
    assignedBy: null,
    isAssigned: false,
    aiTask: "Process overdue payment of £12,450 for Invoice #4521 immediately",
    aiSuggestedReply:
      "Dear Accounts Team,\n\nThank you for bringing this to our attention. I am looking into Invoice #4521 and will arrange payment within 24 hours. Apologies for the delay.\n\nKind regards,\nMichael Hickey",
    attachments: [
      {
        id: "att-2",
        name: "2026-05-19_SupplierLtd_Invoice4521.pdf",
        category: "invoice",
        size: "1.1 MB",
        path: "/pdfs/invoices/2026-05-19_SupplierLtd_Invoice4521.pdf",
      },
    ],
  },
  {
    id: "3",
    messageId: "msg-003",
    from: "compliance@regulator.gov",
    fromName: "Compliance Office",
    to: "mhickey@sterlingtrustees.com",
    cc: "sarah.jones@sterlingtrustees.com",
    subject: "Quarterly compliance report due — June 1st deadline",
    body: `Dear Michael,\n\nThis is a reminder that your quarterly compliance report is due by June 1st 2026. Please ensure all sections are completed including the AML checklist and transaction summary.\n\nFailure to submit on time may result in regulatory penalties.\n\nCompliance Office\nFinancial Regulator`,
    receivedAt: "2026-05-18T14:22:00",
    priority: "medium",
    status: "pending",
    assignedTo: "mhickey@sterlingtrustees.com",
    assignedBy: null,
    isAssigned: false,
    aiTask:
      "Complete and submit quarterly compliance report by June 1st including AML checklist",
    aiSuggestedReply:
      "Dear Compliance Office,\n\nThank you for the reminder. I confirm receipt of this notice and will ensure the quarterly compliance report including the AML checklist and transaction summary is submitted before June 1st.\n\nKind regards,\nMichael Hickey",
    attachments: [],
  },
  {
    id: "4",
    messageId: "msg-004",
    from: "david.wong@partnerlaw.com",
    fromName: "David Wong",
    to: "mhickey@sterlingtrustees.com",
    cc: "",
    subject: "Meeting request — trust restructuring discussion",
    body: `Hi Michael,\n\nI would like to schedule a meeting to discuss the restructuring of the Henderson Trust. We have some new options to consider following the recent legislative changes.\n\nAre you available this week — Thursday or Friday afternoon would work best for us.\n\nBest,\nDavid Wong\nPartner, Wong & Associates`,
    receivedAt: "2026-05-18T11:05:00",
    priority: "medium",
    status: "pending",
    assignedTo: "mhickey@sterlingtrustees.com",
    assignedBy: null,
    isAssigned: false,
    aiTask:
      "Schedule meeting with David Wong to discuss Henderson Trust restructuring",
    aiSuggestedReply:
      "Hi David,\n\nThank you for reaching out. Thursday afternoon works well for me. Shall we say 2:00 PM? Please send a calendar invite and I will confirm.\n\nBest regards,\nMichael Hickey",
    attachments: [],
  },
  {
    id: "5",
    messageId: "msg-005",
    from: "hr@sterlingtrustees.com",
    fromName: "HR Department",
    to: "mhickey@sterlingtrustees.com",
    cc: "",
    subject: "Annual leave policy update — please acknowledge",
    body: `Dear Michael,\n\nPlease find attached the updated annual leave policy effective June 1st 2026. Kindly read and acknowledge receipt by replying to this email.\n\nKey changes include:\n- Leave carry-over reduced from 10 to 5 days\n- New booking system launching June 15th\n\nHR Department\nSterling Trustees LLC`,
    receivedAt: "2026-05-17T16:45:00",
    priority: "medium",
    status: "pending",
    assignedTo: "mhickey@sterlingtrustees.com",
    assignedBy: null,
    isAssigned: false,
    aiTask: "Acknowledge receipt of updated annual leave policy",
    aiSuggestedReply:
      "Dear HR Team,\n\nThank you for the update. I confirm receipt and have noted the key changes to the annual leave policy effective June 1st.\n\nKind regards,\nMichael Hickey",
    attachments: [
      {
        id: "att-3",
        name: "2026-05-17_HR_AnnualLeavePolicy.pdf",
        category: "report",
        size: "0.8 MB",
        path: "/pdfs/reports/2026-05-17_HR_AnnualLeavePolicy.pdf",
      },
    ],
  },
  {
    id: "6",
    messageId: "msg-006",
    from: "newsletter@industrynews.com",
    fromName: "Industry News",
    to: "mhickey@sterlingtrustees.com",
    cc: "",
    subject: "Weekly trust & estate industry roundup",
    body: `Dear Subscriber,\n\nHere is your weekly roundup of trust and estate news:\n\n- New inheritance tax rules proposed for 2027\n- Top 10 trust structures for high net worth clients\n- Industry conference announced for September 2026\n\nVisit our website for full articles.\n\nIndustry News Team`,
    receivedAt: "2026-05-19T07:00:00",
    priority: "low",
    status: "pending",
    assignedTo: "mhickey@sterlingtrustees.com",
    assignedBy: null,
    isAssigned: false,
    aiTask: "Read industry newsletter — no immediate action required",
    aiSuggestedReply: "",
    attachments: [],
  },
  {
    id: "7",
    messageId: "msg-007",
    from: "it@sterlingtrustees.com",
    fromName: "IT Support",
    to: "mhickey@sterlingtrustees.com",
    cc: "",
    subject: "Scheduled system maintenance — Sunday 2am to 4am",
    body: `Dear Michael,\n\nPlease be advised that scheduled system maintenance will take place this Sunday May 24th between 2:00 AM and 4:00 AM. All systems including email and document management will be unavailable during this time.\n\nNo action required from your end.\n\nIT Support\nSterling Trustees LLC`,
    receivedAt: "2026-05-17T10:00:00",
    priority: "low",
    status: "pending",
    assignedTo: "mhickey@sterlingtrustees.com",
    assignedBy: null,
    isAssigned: false,
    aiTask: "Note system downtime Sunday May 24th 2am-4am — no action needed",
    aiSuggestedReply: "",
    attachments: [],
  },
  {
    id: "8",
    messageId: "msg-008",
    from: "peter.hall@clientco.com",
    fromName: "Peter Hall",
    to: "mhickey@sterlingtrustees.com",
    cc: "",
    subject: "Onboarding documents submitted",
    body: `Dear Michael,\n\nPlease be advised that I have submitted all onboarding documents via the client portal as requested. Please let me know if anything else is needed.\n\nThank you,\nPeter Hall`,
    receivedAt: "2026-05-16T13:30:00",
    priority: "low",
    status: "complete",
    assignedTo: "mhickey@sterlingtrustees.com",
    assignedBy: null,
    isAssigned: false,
    aiTask: "Confirm receipt of Peter Hall onboarding documents",
    aiSuggestedReply:
      "Dear Peter,\n\nThank you for submitting your onboarding documents. I can confirm receipt and will be in touch shortly.\n\nKind regards,\nMichael Hickey",
    attachments: [],
  },
  {
    id: "9",
    messageId: "msg-001-dup",
    from: "james.carter@clientco.com",
    fromName: "James Carter",
    to: "mhickey@sterlingtrustees.com",
    cc: "",
    subject: "Contract renewal — please review and sign by Friday",
    body: `Dear Michael,\n\nForwarding the contract renewal directly in case you missed it.\n\nJames`,
    receivedAt: "2026-05-19T09:18:00",
    priority: "high",
    status: "pending",
    assignedTo: "mhickey@sterlingtrustees.com",
    assignedBy: null,
    isAssigned: false,
    aiTask: "Review and sign contract renewal before Friday May 31st",
    aiSuggestedReply: "",
    attachments: [],
    superseded: true,
    supersededNote:
      "You received this directly but it has been assigned through another channel",
  },
];

const priorityMeta: Record<
  Priority,
  {
    label: string;
    text: string;
    bg: string;
    badge: string;
    dot: string;
    ring: string;
    hex: string;
  }
> = {
  high: {
    label: "High",
    text: "text-red-600",
    bg: "bg-white",
    badge: "bg-red-600 text-white",
    dot: "bg-red-600",
    ring: "ring-black",
    hex: "#DC2626",
  },
  medium: {
    label: "Medium",
    text: "text-yellow-600",
    bg: "bg-white",
    badge: "bg-yellow-500 text-black",
    dot: "bg-yellow-500",
    ring: "ring-black",
    hex: "#EAB308",
  },
  low: {
    label: "Low",
    text: "text-blue-600",
    bg: "bg-white",
    badge: "bg-blue-600 text-white",
    dot: "bg-blue-600",
    ring: "ring-black",
    hex: "#2563EB",
  },
};

const categoryMeta: Record<
  AttachmentCategory,
  { label: string; chip: string; folder: string }
> = {
  contract: {
    label: "Contract",
    chip: "bg-white text-black border-black",
    folder: "Contracts",
  },
  invoice: {
    label: "Invoice",
    chip: "bg-white text-black border-black",
    folder: "Invoices",
  },
  report: {
    label: "Report",
    chip: "bg-white text-black border-black",
    folder: "Reports",
  },
  other: {
    label: "Other",
    chip: "bg-white text-black border-black",
    folder: "Other",
  },
};

function formatReceived(iso: string): string {
  const d = new Date(iso);
  const now = new Date("2026-05-19T09:58:00");
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.round(diffMs / 60000);
  const diffHr = Math.round(diffMs / 3600000);
  const diffDay = Math.round(diffMs / 86400000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay <= 7) return `${diffDay}d ago`;
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function shortName(email: string): string {
  if (!email) return "";
  const [local] = email.split("@");
  return local
    .split(/[._-]+/)
    .map((p) => (p ? p[0].toUpperCase() + p.slice(1) : ""))
    .join(" ");
}

type ReplyDraft = {
  reply: string;
  to: string;
  cc: string;
  attachmentName: string;
};

export default function App() {
  const [emails, setEmails] = useState<Email[]>(initialEmails);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, ReplyDraft>>({});
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [completedOpen, setCompletedOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState("Today at 9:58 AM");
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const pendingActive = useMemo(
    () => emails.filter((e) => e.status === "pending" && !e.superseded),
    [emails]
  );
  const supersededEmails = useMemo(
    () => emails.filter((e) => e.superseded),
    [emails]
  );
  const completedEmails = useMemo(
    () => emails.filter((e) => e.status === "complete"),
    [emails]
  );

  const counts = useMemo(() => {
    const high = pendingActive.filter((e) => e.priority === "high").length;
    const medium = pendingActive.filter((e) => e.priority === "medium").length;
    const low = pendingActive.filter((e) => e.priority === "low").length;
    const total = pendingActive.length;
    const assigned = pendingActive.filter((e) => e.isAssigned).length;
    return { high, medium, low, total, assigned };
  }, [pendingActive]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matchesSearch = (e: Email) =>
      !q ||
      e.subject.toLowerCase().includes(q) ||
      e.fromName.toLowerCase().includes(q) ||
      e.from.toLowerCase().includes(q);

    if (filter === "complete") {
      return {
        high: [] as Email[],
        medium: [] as Email[],
        low: [] as Email[],
        list: completedEmails.filter(matchesSearch),
      };
    }
    const base =
      filter === "assigned"
        ? pendingActive.filter((e) => e.isAssigned)
        : filter === "all"
        ? pendingActive
        : pendingActive.filter((e) => e.priority === filter);
    const visible = base.filter(matchesSearch);
    return {
      high: visible.filter((e) => e.priority === "high"),
      medium: visible.filter((e) => e.priority === "medium"),
      low: visible.filter((e) => e.priority === "low"),
      list: visible,
    };
  }, [filter, search, pendingActive, completedEmails]);

  const allAttachments = useMemo(() => {
    const items: { att: Attachment; email: Email }[] = [];
    for (const e of emails) {
      for (const att of e.attachments) {
        items.push({ att, email: e });
      }
    }
    return items;
  }, [emails]);

  const byFolder = useMemo(() => {
    const groups: Record<AttachmentCategory, { att: Attachment; email: Email }[]> = {
      contract: [],
      invoice: [],
      report: [],
      other: [],
    };
    for (const item of allAttachments) {
      groups[item.att.category].push(item);
    }
    return groups;
  }, [allAttachments]);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2400);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const getDraft = (e: Email): ReplyDraft =>
    drafts[e.id] ?? {
      reply: e.aiSuggestedReply,
      to: e.from,
      cc: e.cc,
      attachmentName: "",
    };

  const updateDraft = (id: string, patch: Partial<ReplyDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...getDraftFor(id), ...patch },
    }));
  };

  const getDraftFor = (id: string): ReplyDraft => {
    const e = emails.find((x) => x.id === id);
    return (
      drafts[id] ?? {
        reply: e?.aiSuggestedReply ?? "",
        to: e?.from ?? "",
        cc: e?.cc ?? "",
        attachmentName: "",
      }
    );
  };

  const toggleExpand = (id: string) =>
    setExpandedId((cur) => (cur === id ? null : id));

  const markComplete = (id: string) => {
    setCompletingId(id);
    window.setTimeout(() => {
      setEmails((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status: "complete" } : e))
      );
      setCompletingId(null);
      setExpandedId(null);
      setCompletedOpen(true);
      showToast("Task marked complete");
    }, 360);
  };

  const sendReply = (e: Email) => {
    showToast(`Reply sent to ${e.fromName}`);
  };

  const assignToSarah = (e: Email) => {
    setEmails((prev) =>
      prev.map((x) =>
        x.id === e.id
          ? {
              ...x,
              isAssigned: true,
              assignedBy: "sarah.jones@sterlingtrustees.com",
            }
          : x
      )
    );
    showToast(`Assigned to Sarah Jones`);
  };

  const assignToAli = (e: Email) => {
    setEmails((prev) =>
      prev.map((x) =>
        x.id === e.id
          ? {
              ...x,
              isAssigned: true,
              assignedBy: "ali.khan@sterlingtrustees.com",
            }
          : x
      )
    );
    showToast(`Assigned to Ali Khan`);
  };

  const handleSync = () => {
    setSyncing(true);
    window.setTimeout(() => {
      const now = new Date();
      const h = now.getHours();
      const m = now.getMinutes();
      const hh = ((h + 11) % 12) + 1;
      const ampm = h < 12 ? "AM" : "PM";
      setLastSynced(
        `Today at ${hh}:${m.toString().padStart(2, "0")} ${ampm}`
      );
      setSyncing(false);
      showToast("Inbox synced");
    }, 900);
  };

  const sectionHeader = (p: Priority, count: number) => {
    const meta = priorityMeta[p];
    return (
      <div className="flex items-center gap-3 px-1 pt-2 pb-3">
        <span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />
        <h3 className={`text-sm font-semibold tracking-wide uppercase ${meta.text}`}>
          {meta.label} priority
        </h3>
        <span className="text-xs font-medium text-black bg-white border border-black rounded-full px-2 py-0.5">
          {count}
        </span>
      </div>
    );
  };

  const renderCard = (e: Email) => {
    const meta = priorityMeta[e.priority];
    const expanded = expandedId === e.id;
    const draft = getDraft(e);
    const isCompleting = completingId === e.id;

    return (
      <div
        key={e.id}
        className={`group bg-white rounded-2xl border border-black shadow-card transition-all duration-300 ${
          expanded ? "shadow-cardHover ring-1 ring-black" : "hover:shadow-cardHover"
        } ${isCompleting ? "animate-slideUp" : "animate-fadeIn"}`}
      >
        <button
          type="button"
          onClick={() => toggleExpand(e.id)}
          className="w-full text-left px-5 pt-5 pb-4"
        >
          <div className="flex items-start gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide ${meta.badge} px-2 py-0.5 rounded-full`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-white/90" />
                  {meta.label}
                </span>
                {e.isAssigned && e.assignedBy && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-black bg-white border border-black px-2 py-0.5 rounded-full">
                    <UserPlus className="h-3 w-3" />
                    Assigned to you by {shortName(e.assignedBy)}
                  </span>
                )}
                {e.attachments[0] && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                      categoryMeta[e.attachments[0].category].chip
                    }`}
                  >
                    <FileText className="h-3 w-3" />
                    {categoryMeta[e.attachments[0].category].label}
                  </span>
                )}
              </div>

              <h4 className="text-[15px] font-semibold text-black leading-snug">
                {e.subject}
              </h4>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-black/60">
                <span className="font-medium text-black">{e.fromName}</span>
                <span className="text-black/50">{e.from}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {formatReceived(e.receivedAt)}
                </span>
              </div>

              <div className="mt-3 inline-flex max-w-full items-start gap-2 bg-white text-black border border-black rounded-xl px-3 py-2 text-[13px]">
                <Sparkles className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span className="truncate">{e.aiTask}</span>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <ChevronDown
                className={`h-5 w-5 text-black transition-transform duration-300 ${
                  expanded ? "rotate-180" : ""
                }`}
              />
            </div>
          </div>
        </button>

        <div
          className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
            expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden">
            <div className="px-5 pb-5 pt-1 space-y-4 border-t border-black">
              <div className="mt-4 flex items-center justify-between">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-black">
                  Original email
                </div>
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-black hover:bg-slate-100 px-2 py-1 rounded transition"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    showToast("Opening in Outlook…");
                  }}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open in Outlook
                </button>
              </div>

              <blockquote className="rounded-xl border border-black bg-white px-4 py-3 text-[13.5px] text-black whitespace-pre-line leading-relaxed">
                {e.body}
              </blockquote>

              {e.attachments.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-black">
                    Attachments
                  </div>
                  {e.attachments.map((att) => (
                    <div
                      key={att.id}
                      className="flex flex-wrap items-center gap-3 rounded-xl border border-black bg-white px-3 py-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className="h-9 w-9 rounded-lg bg-white border border-black text-black grid place-items-center">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium text-black truncate">
                            {att.name}
                          </div>
                          <div className="text-[11.5px] text-black/60">
                            {att.size}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full border ${categoryMeta[att.category].chip}`}
                      >
                        {categoryMeta[att.category].label}
                      </span>
                      <button
                        type="button"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          showToast(`Opening ${att.name}`);
                        }}
                        className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-black border border-black px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-3 pt-1">
                <div className="h-px flex-1 bg-black" />
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-black">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI suggested reply
                </div>
                <div className="h-px flex-1 bg-black" />
              </div>

              <div className="space-y-3">
                <textarea
                  value={draft.reply}
                  onChange={(ev) => updateDraft(e.id, { reply: ev.target.value })}
                  rows={Math.min(
                    8,
                    Math.max(3, (draft.reply || "").split("\n").length + 1)
                  )}
                  placeholder={e.aiSuggestedReply ? "" : "No reply needed"}
                  className="w-full rounded-xl border border-black bg-white px-3.5 py-3 text-[13.5px] leading-relaxed text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black transition"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-black">
                      To
                    </span>
                    <input
                      type="email"
                      value={draft.to}
                      onChange={(ev) => updateDraft(e.id, { to: ev.target.value })}
                      className="mt-1 w-full rounded-lg border border-black bg-white px-3 py-2 text-[13px] text-black focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-black">
                      CC
                    </span>
                    <input
                      type="text"
                      value={draft.cc}
                      onChange={(ev) => updateDraft(e.id, { cc: ev.target.value })}
                      placeholder="Add CC recipients"
                      className="mt-1 w-full rounded-lg border border-black bg-white px-3 py-2 text-[13px] text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black"
                    />
                  </label>
                </div>

                <label className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-black bg-white px-3 py-2.5 cursor-pointer hover:bg-slate-100 transition">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-black">
                    <Paperclip className="h-4 w-4" />
                    Attach PDF
                  </span>
                  <span className="text-[12.5px] text-black/60 truncate">
                    {draft.attachmentName || "No file selected"}
                  </span>
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(ev) => {
                      const f = ev.target.files?.[0];
                      if (f) updateDraft(e.id, { attachmentName: f.name });
                    }}
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    sendReply(e);
                  }}
                  className="inline-flex items-center gap-2 bg-black hover:bg-slate-800 text-white text-[13px] font-semibold px-4 py-2 rounded-lg border border-black shadow-sm transition"
                >
                  <Send className="h-4 w-4" />
                  Send Reply
                </button>
                <button
                  type="button"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    assignToSarah(e);
                  }}
                  className="inline-flex items-center gap-2 bg-white hover:bg-slate-100 text-black text-[13px] font-semibold px-4 py-2 rounded-lg border border-black transition"
                >
                  <UserPlus className="h-4 w-4" />
                  Assign to Sarah
                </button>
                <button
                  type="button"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    assignToAli(e);
                  }}
                  className="inline-flex items-center gap-2 bg-white hover:bg-slate-100 text-black text-[13px] font-semibold px-4 py-2 rounded-lg border border-black transition"
                >
                  <UserPlus className="h-4 w-4" />
                  Assign to Ali
                </button>
                <button
                  type="button"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    markComplete(e.id);
                  }}
                  className="inline-flex items-center gap-2 bg-black hover:bg-slate-800 text-white text-[13px] font-semibold px-4 py-2 rounded-lg border border-black shadow-sm transition"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Mark Complete
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderSupersededCard = (e: Email) => (
    <div
      key={e.id}
      className="relative rounded-2xl border border-black bg-white px-5 py-4 opacity-60"
      title={e.supersededNote}
    >
      <div className="absolute -top-2 left-4 inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider bg-black text-white px-2 py-0.5 rounded-full">
        <Ban className="h-3 w-3" />
        Superseded — assigned version active
      </div>
      <div className="flex items-start gap-4 mt-2">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="inline-flex items-center text-[11px] font-semibold uppercase tracking-wide bg-white text-black border border-black px-2 py-0.5 rounded-full">
              {priorityMeta[e.priority].label}
            </span>
            <span className="text-[11px] text-black/60 font-medium">
              duplicate
            </span>
          </div>
          <h4 className="text-[15px] font-semibold text-black/60 line-through leading-snug">
            {e.subject}
          </h4>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-black/60">
            <span className="font-medium">{e.fromName}</span>
            <span>{e.from}</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatReceived(e.receivedAt)}
            </span>
          </div>
          <div className="mt-2 inline-flex items-center gap-1.5 text-[12px] text-black/60">
            <AlertCircle className="h-3.5 w-3.5" />
            {e.supersededNote}
          </div>
        </div>
        <ShieldCheck className="h-5 w-5 text-black/50" />
      </div>
    </div>
  );

  const statPill = (
    label: string,
    value: number,
    style: { text: string; dot?: string }
  ) => (
    <div className="flex items-center gap-2.5 rounded-full px-3.5 py-1.5 bg-white border border-black">
      {style.dot && <span className={`h-2 w-2 rounded-full ${style.dot}`} />}
      <span className="text-[12.5px] font-medium text-black">{label}</span>
      <span className={`text-[13px] font-bold ${style.text}`}>{value}</span>
    </div>
  );

  const filterPill = (key: FilterKey, label: string, count?: number) => {
    const active = filter === key;
    return (
      <button
        key={key}
        type="button"
        onClick={() => setFilter(key)}
        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[13px] font-medium transition border ${
          active
            ? "bg-black text-white border-black shadow-sm"
            : "bg-white text-black border-black hover:bg-slate-100"
        }`}
      >
        {label}
        {typeof count === "number" && (
          <span
            className={`text-[11px] font-semibold rounded-full px-1.5 py-0.5 ${
              active ? "bg-white/20 text-white" : "bg-white border border-black text-black"
            }`}
          >
            {count}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="min-h-full font-sans">
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-7">
        <header className="bg-white rounded-2xl border border-black shadow-card px-5 md:px-7 py-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-white border border-black text-black grid place-items-center">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-[18px] md:text-[20px] font-semibold text-black leading-tight">
                  Email Dashboard
                  <span className="text-black/50 font-medium">
                    {" — "}Sterling Trustees LLC
                  </span>
                </h1>
                <div className="text-[12.5px] text-black/60 mt-0.5">
                  AI-prioritised tasks from your inbox
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <div className="text-[12.5px] text-black/60">
                <span className="font-medium text-black">
                  mhickey@sterlingtrustees.com
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[12px] text-black/60">
                  Last synced:{" "}
                  <span className="font-medium text-black">{lastSynced}</span>
                </span>
                <button
                  type="button"
                  onClick={handleSync}
                  disabled={syncing}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-black bg-white hover:bg-slate-100 border border-black px-3 py-1.5 rounded-lg transition disabled:opacity-60"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`}
                  />
                  {syncing ? "Syncing…" : "Sync Now"}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {statPill("High", counts.high, {
              text: "text-red-600",
              dot: "bg-red-600",
            })}
            {statPill("Medium", counts.medium, {
              text: "text-yellow-600",
              dot: "bg-yellow-500",
            })}
            {statPill("Low", counts.low, {
              text: "text-blue-600",
              dot: "bg-blue-600",
            })}
            {statPill("Total", counts.total, {
              text: "text-black",
            })}
          </div>
        </header>

        <div className="mt-5 bg-white rounded-2xl border border-black shadow-card px-4 md:px-5 py-3.5 flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            {filterPill("all", "All", counts.total)}
            {filterPill("high", "High", counts.high)}
            {filterPill("medium", "Medium", counts.medium)}
            {filterPill("low", "Low", counts.low)}
            {filterPill("assigned", "Assigned", counts.assigned)}
            {filterPill("complete", "Complete", completedEmails.length)}
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="h-4 w-4 text-black absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(ev) => setSearch(ev.target.value)}
              placeholder="Search subject or sender…"
              className="w-full rounded-lg border border-black bg-white pl-9 pr-3 py-2 text-[13px] text-black placeholder-black/40 focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black"
            />
          </div>
        </div>

        <main className="mt-6 space-y-7">
          {filter === "complete" ? (
            <section>
              <div className="flex items-center gap-3 px-1 pt-1 pb-3">
                <CheckCircle2 className="h-4 w-4 text-black" />
                <h3 className="text-sm font-semibold tracking-wide uppercase text-black">
                  Completed
                </h3>
                <span className="text-xs font-medium text-black bg-white border border-black rounded-full px-2 py-0.5">
                  {filtered.list.length}
                </span>
              </div>
              <div className="grid gap-3">
                {filtered.list.length === 0 ? (
                  <EmptyState label="No completed tasks match your search" />
                ) : (
                  filtered.list.map((e) => (
                    <CompletedRow key={e.id} email={e} />
                  ))
                )}
              </div>
            </section>
          ) : (
            <>
              {(["high", "medium", "low"] as Priority[]).map((p) => {
                const list = filtered[p];
                if (filter !== "all" && filter !== "assigned" && filter !== p) {
                  return null;
                }
                if (list.length === 0) return null;
                return (
                  <section key={p}>
                    {sectionHeader(p, list.length)}
                    <div className="grid gap-3.5">{list.map(renderCard)}</div>
                    {p === "high" && supersededEmails.length > 0 && (
                      <div className="mt-3.5 grid gap-3.5">
                        {supersededEmails.map(renderSupersededCard)}
                      </div>
                    )}
                  </section>
                );
              })}

              {filtered.high.length === 0 &&
                filtered.medium.length === 0 &&
                filtered.low.length === 0 && (
                  <EmptyState label="No tasks match your filters" />
                )}
            </>
          )}

          {filter !== "complete" && (
            <section className="bg-white rounded-2xl border border-black shadow-card overflow-hidden">
              <button
                type="button"
                onClick={() => setCompletedOpen((v) => !v)}
                className="w-full flex items-center justify-between px-5 py-3.5 text-left hover:bg-slate-100 transition"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-4 w-4 text-black" />
                  <span className="text-[13.5px] font-semibold text-black">
                    Completed
                  </span>
                  <span className="text-[11px] font-semibold text-black bg-white border border-black rounded-full px-2 py-0.5">
                    {completedEmails.length}
                  </span>
                </div>
                <ChevronRight
                  className={`h-4 w-4 text-black transition-transform ${
                    completedOpen ? "rotate-90" : ""
                  }`}
                />
              </button>
              <div
                className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                  completedOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="border-t border-black px-3 py-3 space-y-2">
                    {completedEmails.length === 0 ? (
                      <div className="px-3 py-4 text-center text-[13px] text-black/60">
                        Nothing completed yet
                      </div>
                    ) : (
                      completedEmails.map((e) => (
                        <CompletedRow key={e.id} email={e} />
                      ))
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          <section className="bg-white rounded-2xl border border-black shadow-card p-5 md:p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-9 w-9 rounded-xl bg-white border border-black text-black grid place-items-center">
                <Folder className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-[15px] font-semibold text-black">
                  Downloaded PDF files
                </h3>
                <p className="text-[12.5px] text-black/60">
                  Attachments organised by category
                </p>
              </div>
              <div className="ml-auto text-[12px] text-black/60">
                {allAttachments.length} files
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(["contract", "invoice", "report", "other"] as AttachmentCategory[]).map(
                (cat) => (
                  <PdfFolder
                    key={cat}
                    category={cat}
                    items={byFolder[cat]}
                    onOpen={(att) => showToast(`Opening ${att.name}`)}
                  />
                )
              )}
            </div>
          </section>
        </main>

        <footer className="mt-8 mb-4 text-center text-[11.5px] text-black/50">
          Sterling Trustees LLC · Internal demo · No real emails sent
        </footer>
      </div>

      <div
        className={`fixed bottom-5 left-1/2 -translate-x-1/2 transition-all duration-300 ${
          toast
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-2 pointer-events-none"
        }`}
      >
        <div className="bg-black text-white text-[13px] font-medium px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 border border-black">
          <Inbox className="h-4 w-4 text-white" />
          {toast}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="bg-white rounded-2xl border border-dashed border-black px-6 py-10 text-center">
      <Inbox className="h-6 w-6 text-black mx-auto mb-2" />
      <div className="text-[13.5px] text-black">{label}</div>
    </div>
  );
}

function CompletedRow({ email }: { email: Email }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-black bg-white opacity-70">
      <div className="h-7 w-7 rounded-full bg-white border border-black text-black grid place-items-center flex-shrink-0">
        <CheckCircle2 className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[13.5px] font-medium text-black truncate line-through decoration-black/40">
          {email.subject}
        </div>
        <div className="text-[11.5px] text-black/60 truncate">
          {email.fromName} · {email.from}
        </div>
      </div>
      <span className="text-[11px] font-medium text-black bg-white border border-black px-2 py-0.5 rounded-full">
        Done
      </span>
    </div>
  );
}

function PdfFolder({
  category,
  items,
  onOpen,
}: {
  category: AttachmentCategory;
  items: { att: Attachment; email: Email }[];
  onOpen: (a: Attachment) => void;
}) {
  const meta = categoryMeta[category];
  return (
    <div className="rounded-xl border border-black bg-white p-3.5">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <Folder className="h-4 w-4 text-black" />
          <span className="text-[13px] font-semibold text-black">
            {meta.folder}
          </span>
        </div>
        <span className="text-[11px] font-semibold text-black bg-white border border-black px-2 py-0.5 rounded-full">
          {items.length}
        </span>
      </div>
      {items.length === 0 ? (
        <div className="text-[12.5px] text-black/50 px-1 py-2">
          No files in this folder
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(({ att, email }) => (
            <div
              key={att.id}
              className="flex flex-wrap items-center gap-3 rounded-lg bg-white border border-black px-3 py-2.5"
            >
              <div className="h-8 w-8 rounded-lg bg-white border border-black text-black grid place-items-center flex-shrink-0">
                <FileText className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-medium text-black truncate">
                  {att.name}
                </div>
                <div className="text-[11.5px] text-black/60 truncate">
                  {att.size} · {email.subject}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpen(att)}
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-black border border-black px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
