import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Role = "super_admin" | "hr";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  college: string;
  role: string;
  policyStatus: "pending" | "sent" | "accepted";
  offerStatus: "pending" | "sent" | "signed";
}

export interface Batch {
  id: string;
  name: string;
  startDate: string;
  duration: string;
  createdAt: string;
  confirmationSent: boolean;
  confirmationReplies: number;
  students: Student[];
}

export interface EmailLog {
  id: string;
  to: string;
  subject: string;
  body: string;
  attachment?: string;
  sentAt: string;
  type: "confirmation" | "policy" | "offer" | "department_intro" | "training" | "feedback";
}

export interface TemplateDoc {
  id: string;
  name: string;
  kind: "offer" | "nda" | "policy";
  ext: "pdf" | "doc";
  body: string;
  updatedAt: string;
}

interface HRMSState {
  users: User[];
  currentUserId: string | null;
  batches: Batch[];
  emails: EmailLog[];
  templates: TemplateDoc[];
  logo: string | null;
}

const STORAGE_KEY = "hrms_state_v1";

const defaultTemplates: TemplateDoc[] = [
  {
    id: "tpl-offer",
    name: "Internship Offer Letter",
    kind: "offer",
    ext: "pdf",
    body: `Dear {{studentName}},\n\nWe are pleased to offer you an internship at {{companyName}} for the role of {{role}}.\n\nStart Date: {{startDate}}\nDuration: {{duration}}\nStipend: {{stipend}}\n\nRegards,\nHR Team`,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tpl-nda",
    name: "Non-Disclosure Agreement (NDA)",
    kind: "nda",
    ext: "pdf",
    body: `NON-DISCLOSURE AGREEMENT\n\nThis NDA is entered into between {{companyName}} and {{studentName}} on {{date}}.\n\nThe intern agrees not to disclose any confidential information...`,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tpl-policy",
    name: "Internship Agreement Policy",
    kind: "policy",
    ext: "pdf",
    body: `INTERNSHIP AGREEMENT POLICY\n\n1. Working Hours\n2. Code of Conduct\n3. Confidentiality\n4. Intellectual Property\n5. Termination\n\nBy accepting, the intern agrees to abide by all policies of {{companyName}}.`,
    updatedAt: new Date().toISOString(),
  },
];

const defaultState: HRMSState = {
  users: [
    { id: "u-super", name: "Super Admin", email: "super@hrms.com", password: "admin123", role: "super_admin" },
    { id: "u-hr", name: "HR Manager", email: "hr@hrms.com", password: "hr123", role: "hr" },
  ],
  currentUserId: null,
  batches: [],
  emails: [],
  templates: defaultTemplates,
  logo: null,
};

function loadState(): HRMSState {
  if (typeof window === "undefined") return defaultState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    return { ...defaultState, ...parsed, templates: parsed.templates?.length ? parsed.templates : defaultTemplates };
  } catch {
    return defaultState;
  }
}

function saveState(state: HRMSState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

interface HRMSContextValue {
  state: HRMSState;
  currentUser: User | null;
  login: (email: string, password: string, role: Role) => { ok: boolean; message: string };
  signup: (data: Omit<User, "id">) => { ok: boolean; message: string };
  forgotPassword: (email: string, newPassword: string) => { ok: boolean; message: string };
  logout: () => void;
  setLogo: (dataUrl: string | null) => void;
  createBatch: (data: Omit<Batch, "id" | "createdAt" | "students" | "confirmationSent" | "confirmationReplies">) => Batch;
  addStudents: (batchId: string, students: Omit<Student, "id" | "policyStatus" | "offerStatus">[]) => void;
  removeStudent: (batchId: string, studentId: string) => void;
  sendConfirmationEmail: (batchId: string, subject: string, body: string) => void;
  simulateReply: (batchId: string) => void;
  sendPolicy: (batchId: string, studentIds: string[]) => void;
  markPolicyAccepted: (batchId: string, studentId: string) => void;
  sendOfferAndNDA: (batchId: string, studentIds: string[], offerBody: string, ndaBody: string) => void;
  updateTemplate: (id: string, body: string) => void;
  sendDepartmentIntro: (batchId: string, subject: string, body: string, meetingLink: string, attachment?: string) => void;
  sendInternsTraining: (batchId: string, subject: string, body: string, sourceCodeLink: string, attachment?: string) => void;
  sendInternFeedback: (batchId: string, studentIds: string[], subject: string, body: string) => void;
}

const HRMSContext = createContext<HRMSContextValue | null>(null);

export function HRMSProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<HRMSState>(defaultState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveState(state);
  }, [state, hydrated]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId],
  );

  const login: HRMSContextValue["login"] = useCallback((email, password, role) => {
    let result = { ok: false, message: "Invalid credentials" };
    setState((s) => {
      const user = s.users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password && u.role === role,
      );
      if (!user) return s;
      result = { ok: true, message: "Welcome back!" };
      return { ...s, currentUserId: user.id };
    });
    return result;
  }, []);

  const signup: HRMSContextValue["signup"] = useCallback((data) => {
    let result = { ok: false, message: "Email already registered" };
    setState((s) => {
      if (s.users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) return s;
      const user: User = { ...data, id: `u-${Date.now()}` };
      result = { ok: true, message: "Account created" };
      return { ...s, users: [...s.users, user], currentUserId: user.id };
    });
    return result;
  }, []);

  const forgotPassword: HRMSContextValue["forgotPassword"] = useCallback((email, newPassword) => {
    let result = { ok: false, message: "Email not found" };
    setState((s) => {
      const idx = s.users.findIndex((u) => u.email.toLowerCase() === email.toLowerCase());
      if (idx === -1) return s;
      const users = [...s.users];
      users[idx] = { ...users[idx], password: newPassword };
      result = { ok: true, message: "Password reset successful" };
      return { ...s, users };
    });
    return result;
  }, []);

  const logout = useCallback(() => setState((s) => ({ ...s, currentUserId: null })), []);

  const setLogo = useCallback((dataUrl: string | null) => setState((s) => ({ ...s, logo: dataUrl })), []);

  const createBatch: HRMSContextValue["createBatch"] = useCallback((data) => {
    const batch: Batch = {
      ...data,
      id: `b-${Date.now()}`,
      createdAt: new Date().toISOString(),
      confirmationSent: false,
      confirmationReplies: 0,
      students: [],
    };
    setState((s) => ({ ...s, batches: [...s.batches, batch] }));
    return batch;
  }, []);

  const addStudents: HRMSContextValue["addStudents"] = useCallback((batchId, students) => {
    setState((s) => ({
      ...s,
      batches: s.batches.map((b) =>
        b.id === batchId
          ? {
              ...b,
              students: [
                ...b.students,
                ...students.map((st, i) => ({
                  ...st,
                  id: `s-${Date.now()}-${i}`,
                  policyStatus: "pending" as const,
                  offerStatus: "pending" as const,
                })),
              ],
            }
          : b,
      ),
    }));
  }, []);

  const removeStudent: HRMSContextValue["removeStudent"] = useCallback((batchId, studentId) => {
    setState((s) => ({
      ...s,
      batches: s.batches.map((b) =>
        b.id === batchId ? { ...b, students: b.students.filter((st) => st.id !== studentId) } : b,
      ),
    }));
  }, []);

  const sendConfirmationEmail: HRMSContextValue["sendConfirmationEmail"] = useCallback(
    (batchId, subject, body) => {
      setState((s) => {
        const b = s.batches.find((x) => x.id === batchId);
        if (!b) return s;
        const email: EmailLog = {
          id: `e-${Date.now()}`,
          to: "students@batch",
          subject,
          body,
          sentAt: new Date().toISOString(),
          type: "confirmation",
        };
        return {
          ...s,
          emails: [...s.emails, email],
          batches: s.batches.map((x) => (x.id === batchId ? { ...x, confirmationSent: true } : x)),
        };
      });
    },
    [],
  );

  const simulateReply = useCallback((batchId: string) => {
    setState((s) => ({
      ...s,
      batches: s.batches.map((b) =>
        b.id === batchId ? { ...b, confirmationReplies: b.confirmationReplies + 1 } : b,
      ),
    }));
  }, []);

  const sendPolicy: HRMSContextValue["sendPolicy"] = useCallback((batchId, studentIds) => {
    setState((s) => ({
      ...s,
      emails: [
        ...s.emails,
        {
          id: `e-${Date.now()}`,
          to: studentIds.join(","),
          subject: "Internship Agreement Policy",
          body: "Please review and accept.",
          attachment: "Internship Agreement Policy.pdf",
          sentAt: new Date().toISOString(),
          type: "policy",
        },
      ],
      batches: s.batches.map((b) =>
        b.id === batchId
          ? {
              ...b,
              students: b.students.map((st) =>
                studentIds.includes(st.id) && st.policyStatus === "pending"
                  ? { ...st, policyStatus: "sent" }
                  : st,
              ),
            }
          : b,
      ),
    }));
  }, []);

  const markPolicyAccepted: HRMSContextValue["markPolicyAccepted"] = useCallback((batchId, studentId) => {
    setState((s) => ({
      ...s,
      batches: s.batches.map((b) =>
        b.id === batchId
          ? {
              ...b,
              students: b.students.map((st) =>
                st.id === studentId ? { ...st, policyStatus: "accepted" } : st,
              ),
            }
          : b,
      ),
    }));
  }, []);

  const sendOfferAndNDA: HRMSContextValue["sendOfferAndNDA"] = useCallback(
    (batchId, studentIds, offerBody, ndaBody) => {
      setState((s) => ({
        ...s,
        emails: [
          ...s.emails,
          {
            id: `e-${Date.now()}-o`,
            to: studentIds.join(","),
            subject: "Internship Offer Letter",
            body: offerBody,
            attachment: "Offer Letter.pdf",
            sentAt: new Date().toISOString(),
            type: "offer",
          },
          {
            id: `e-${Date.now()}-n`,
            to: studentIds.join(","),
            subject: "Non-Disclosure Agreement (NDA)",
            body: ndaBody,
            attachment: "NDA.pdf",
            sentAt: new Date().toISOString(),
            type: "offer",
          },
        ],
        batches: s.batches.map((b) =>
          b.id === batchId
            ? {
                ...b,
                students: b.students.map((st) =>
                  studentIds.includes(st.id) ? { ...st, offerStatus: "sent" } : st,
                ),
              }
            : b,
        ),
      }));
    },
    [],
  );

  const updateTemplate: HRMSContextValue["updateTemplate"] = useCallback((id, body) => {
    setState((s) => ({
      ...s,
      templates: s.templates.map((t) =>
        t.id === id ? { ...t, body, updatedAt: new Date().toISOString() } : t,
      ),
    }));
  }, []);

  const sendDepartmentIntro: HRMSContextValue["sendDepartmentIntro"] = useCallback(
    (batchId, subject, body, meetingLink, attachment) => {
      setState((s) => ({
        ...s,
        emails: [
          ...s.emails,
          {
            id: `e-${Date.now()}-di`,
            to: `batch:${batchId}`,
            subject,
            body: `${body}\n\nMeeting Link: ${meetingLink}`,
            attachment,
            sentAt: new Date().toISOString(),
            type: "department_intro",
          },
        ],
      }));
    },
    [],
  );

  const sendInternsTraining: HRMSContextValue["sendInternsTraining"] = useCallback(
    (batchId, subject, body, sourceCodeLink, attachment) => {
      setState((s) => ({
        ...s,
        emails: [
          ...s.emails,
          {
            id: `e-${Date.now()}-tr`,
            to: `batch:${batchId}`,
            subject,
            body: `${body}\n\nSource Code Access: ${sourceCodeLink}`,
            attachment,
            sentAt: new Date().toISOString(),
            type: "training",
          },
        ],
      }));
    },
    [],
  );

  const sendInternFeedback: HRMSContextValue["sendInternFeedback"] = useCallback(
    (batchId, studentIds, subject, body) => {
      setState((s) => ({
        ...s,
        emails: [
          ...s.emails,
          {
            id: `e-${Date.now()}-fb`,
            to: studentIds.length ? studentIds.join(",") : `batch:${batchId}`,
            subject,
            body,
            sentAt: new Date().toISOString(),
            type: "feedback",
          },
        ],
      }));
    },
    [],
  );

  const value: HRMSContextValue = {
    state,
    currentUser,
    login,
    signup,
    forgotPassword,
    logout,
    setLogo,
    createBatch,
    addStudents,
    removeStudent,
    sendConfirmationEmail,
    simulateReply,
    sendPolicy,
    markPolicyAccepted,
    sendOfferAndNDA,
    updateTemplate,
    sendDepartmentIntro,
    sendInternsTraining,
    sendInternFeedback,
  };

  return <HRMSContext.Provider value={value}>{children}</HRMSContext.Provider>;
}

export function useHRMS() {
  const ctx = useContext(HRMSContext);
  if (!ctx) throw new Error("useHRMS must be used inside HRMSProvider");
  return ctx;
}

// Theme
type Theme = "light" | "dark";
const ThemeContext = createContext<{ theme: Theme; toggle: () => void } | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const saved = (typeof window !== "undefined" && window.localStorage.getItem("hrms_theme")) as Theme | null;
    const initial: Theme = saved ?? (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(initial);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem("hrms_theme", theme);
  }, [theme]);

  const toggle = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);
  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}