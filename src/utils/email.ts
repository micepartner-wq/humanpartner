import type { QuoteInquiryPayload } from "../api/inquiryApi";

const HOSTED_SITE_EMAIL_API_PATH = "/api/email/send";
const DEFAULT_SITE_EMAIL_API_URL =
    "https://us-central1-humanpartner-77b4c.cloudfunctions.net/sendSiteEmailV2";
const configuredSiteEmailApiUrl = (import.meta.env.VITE_SITE_EMAIL_API_URL || "").trim();
const DEFAULT_QUOTE_REQUEST_RECEIVER_EMAIL = "hm_solution@naver.com";

const normalizeEndpoint = (value?: string) => (value || "").trim();

const getSiteEmailApiCandidates = () => {
    const candidates: string[] = [];
    const currentOrigin =
        typeof window !== "undefined" && window.location?.origin ? window.location.origin.trim() : "";
    const isLocalhostOrigin = /localhost|127\.0\.0\.1/i.test(currentOrigin);

    if (configuredSiteEmailApiUrl) {
        candidates.push(configuredSiteEmailApiUrl);
    }

    if (currentOrigin && !isLocalhostOrigin) {
        candidates.push(`${currentOrigin}${HOSTED_SITE_EMAIL_API_PATH}`);
    }

    candidates.push(HOSTED_SITE_EMAIL_API_PATH);
    candidates.push(DEFAULT_SITE_EMAIL_API_URL);

    return Array.from(new Set(candidates.map((item) => normalizeEndpoint(item)).filter(Boolean)));
};

const sendSiteEmailRequest = async (params: {
    to: string | string[];
    subject: string;
    html: string;
    replyTo?: string;
}) => {
    const endpoints = getSiteEmailApiCandidates();
    let lastError: Error | null = null;

    for (const endpoint of endpoints) {
        try {
            const response = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(params),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                throw new Error(errorData?.error || `Email send failed (${response.status})`);
            }

            return response.json();
        } catch (error) {
            lastError = error instanceof Error ? error : new Error(String(error));
            console.error(`Email endpoint failed: ${endpoint}`, lastError);
        }
    }

    throw lastError || new Error("Email send failed");
};

const escapeHtml = (value: string) =>
    value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

const getDisplayValue = (value?: string) => {
    const normalized = (value || "").trim();
    return normalized ? escapeHtml(normalized) : "-";
};

const getMultilineDisplayValue = (value?: string) => {
    const normalized = (value || "").trim();
    return normalized ? escapeHtml(normalized).replace(/\n/g, "<br />") : "-";
};

const getMailtoLink = (email?: string) => {
    const normalized = (email || "").trim();
    if (!normalized) {
        return "-";
    }

    return `<a href="mailto:${encodeURI(normalized)}" style="color:#1d4ed8; text-decoration:none; font-weight:600; font-size:16px;">${escapeHtml(normalized)}</a>`;
};

const getTelLink = (phone?: string) => {
    const normalized = (phone || "").trim();
    if (!normalized) {
        return "-";
    }

    return `<a href="tel:${escapeHtml(normalized)}" style="color:#0f172a; text-decoration:none; font-weight:600; font-size:16px;">${escapeHtml(normalized)}</a>`;
};

const createDetailRow = (label: string, value: string, borderless = false) => `
    <tr>
        <td valign="top" style="width:124px; padding:13px 12px 13px 0; ${borderless ? "" : "border-bottom:1px solid #eef0f3;"} color:#6b7280; font-size:14px; line-height:1.6;">
            ${label}
        </td>
        <td valign="top" style="padding:13px 0; ${borderless ? "" : "border-bottom:1px solid #eef0f3;"} color:#111827; font-size:16px; line-height:1.6; font-weight:600;">
            ${value}
        </td>
    </tr>`;

export const sendQuoteInquiryFallbackEmail = async (
    payload: QuoteInquiryPayload,
    requester?: {
        userId?: string;
        userName?: string;
        userEmail?: string;
    },
) => {
    return sendQuoteInquiryNotificationEmail(
        payload,
        [DEFAULT_QUOTE_REQUEST_RECEIVER_EMAIL],
        requester,
        { variant: "fallback" },
    );
};

const normalizeEmail = (value: string) => value.trim().toLowerCase();

const getQuoteInquiryEmailHtml = (
    payload: QuoteInquiryPayload,
    requester?: {
        userId?: string;
        userName?: string;
        userEmail?: string;
    },
    variant: "standard" | "fallback" = "standard",
) => {
    const statusLabel = variant === "fallback" ? "Fallback 접수" : "정상 접수";
    const statusTone =
        variant === "fallback"
            ? "background:#fff7ed; color:#c2410c; border:1px solid #fed7aa;"
            : "background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe;";
    const summaryMessage =
        variant === "fallback"
            ? "온라인 문의가 메일 fallback 경로로 접수되었습니다. DB 저장 상태도 함께 확인해 주세요."
            : "온라인 견적문의가 정상 접수되었습니다. 아래 내용을 확인한 뒤 고객에게 회신해 주세요.";
    const requesterEmail = requester?.userEmail || payload.email;
    const replyLink = requesterEmail
        ? `mailto:${encodeURI(requesterEmail)}?subject=${encodeURIComponent(`[휴먼파트너 답변] ${payload.companyName}`)}`
        : "";
    const productBadges =
        payload.neededProducts.length > 0
            ? payload.neededProducts
                  .map(
                      (item) => `
                        <span style="display:inline-block; margin:0 6px 6px 0; padding:4px 12px; border-radius:6px; background:#f3f4f6; color:#374151; font-size:14px; font-weight:600; border:1px solid #e5e7eb;">
                            ${escapeHtml(item)}
                        </span>
                    `,
                  )
                  .join("")
            : `
                <span style="display:inline-block; padding:4px 12px; border-radius:6px; background:#f9fafb; color:#9ca3af; font-size:14px; font-weight:600; border:1px solid #e5e7eb;">
                    선택된 품목 없음
                </span>
            `;

    const sectionTitle = (title: string) => `
        <tr>
            <td style="padding:28px 32px 8px; font-size:14px; font-weight:700; letter-spacing:0.06em; color:#001e45;">
                ${title}
            </td>
        </tr>
    `;

    const htmlContent = `
        <div style="display:none; max-height:0; overflow:hidden; opacity:0; mso-hide:all;">
            휴먼파트너 견적문의가 접수되었습니다. 업체명 ${escapeHtml(payload.companyName)}, 담당자 ${escapeHtml(payload.contactName)}.
        </div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%; background:#f3f4f6; margin:0; padding:28px 0; font-family:'Pretendard','Apple SD Gothic Neo','Malgun Gothic',Arial,sans-serif; -webkit-text-size-adjust:100%;">
            <tr>
                <td align="center" style="padding:0 12px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%; max-width:640px; background:#ffffff; border:1px solid #e5e7eb; border-radius:10px; overflow:hidden;">
                        <tr>
                            <td style="padding:28px 32px 26px; background:#001e45;">
                                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                                    <tr>
                                        <td style="font-size:14px; font-weight:800; letter-spacing:0.14em; color:#ffffff;">
                                            HUMAN PARTNER
                                        </td>
                                        <td align="right">
                                            <span style="display:inline-block; padding:5px 12px; border-radius:999px; font-size:12px; font-weight:700; ${statusTone}">
                                                ${statusLabel}
                                            </span>
                                        </td>
                                    </tr>
                                </table>
                                <h1 style="margin:20px 0 8px; font-size:26px; line-height:1.3; color:#ffffff; font-weight:800; letter-spacing:-0.02em;">
                                    견적 문의 접수
                                </h1>
                                <p style="margin:0; font-size:15px; line-height:1.7; color:#cbd5e1;">
                                    ${summaryMessage}
                                </p>
                            </td>
                        </tr>

                        ${sectionTitle("신청자 정보")}
                        <tr>
                            <td style="padding:0 32px;">
                                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                                    ${createDetailRow("업체명", getDisplayValue(payload.companyName))}
                                    ${createDetailRow("담당자", getDisplayValue(payload.contactName))}
                                    ${createDetailRow("연락처", getTelLink(payload.phone))}
                                    ${createDetailRow("이메일", getMailtoLink(payload.email))}
                                    ${createDetailRow("유입경로", getDisplayValue(payload.referralSources?.join(", ")), true)}
                                </table>
                            </td>
                        </tr>

                        ${sectionTitle("렌탈 요청")}
                        <tr>
                            <td style="padding:0 32px;">
                                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                                    ${createDetailRow("필요 품목", productBadges)}
                                    ${createDetailRow("렌탈 기간", `${getDisplayValue(payload.rentalStart)} ~ ${getDisplayValue(payload.rentalEnd)}`)}
                                    ${createDetailRow("예상 수량", getDisplayValue(payload.quantity))}
                                    ${createDetailRow("예산 범위", getDisplayValue(payload.budget))}
                                    ${createDetailRow("설치 / 회수 장소", getDisplayValue(payload.location), true)}
                                </table>
                            </td>
                        </tr>

                        ${sectionTitle("요청 내용")}
                        <tr>
                            <td style="padding:0 32px;">
                                <div style="padding:16px 18px; border-left:4px solid #001e45; background:#f9fafb; color:#374151; font-size:16px; line-height:1.8;">
                                    ${getMultilineDisplayValue(payload.notes)}
                                </div>
                            </td>
                        </tr>

                        ${
                            replyLink
                                ? `
                                    <tr>
                                        <td style="padding:26px 32px 0;">
                                            <a href="${replyLink}" style="display:inline-block; padding:14px 24px; border-radius:8px; background:#001e45; color:#ffffff; text-decoration:none; font-size:15px; font-weight:700;">
                                                문의자에게 회신하기
                                            </a>
                                        </td>
                                    </tr>
                                `
                                : ""
                        }

                        <tr>
                            <td style="padding:26px 32px 28px;">
                                <div style="border-top:1px solid #eef0f3; padding-top:14px; font-size:12px; line-height:1.7; color:#9ca3af;">
                                    문의자 계정 · ${escapeHtml(requester?.userName || payload.contactName || "-")} (${escapeHtml(requester?.userId || "guest")}) · ${escapeHtml(requesterEmail || "-")}
                                </div>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    `;

    return htmlContent;
};

// 메일 제목: 담당자명 / 업체명
const getQuoteInquirySubject = (payload: QuoteInquiryPayload) => {
    const contactName = (payload.contactName || "").trim();
    const companyName = (payload.companyName || "").trim();
    const label = [contactName, companyName].filter(Boolean).join(" / ");
    return `[휴먼파트너 견적문의] ${label}`.trim();
};
export const sendQuoteInquiryNotificationEmail = async (
    payload: QuoteInquiryPayload,
    recipients: string[],
    requester?: {
        userId?: string;
        userName?: string;
        userEmail?: string;
    },
    options?: {
        variant?: "standard" | "fallback";
    },
) => {
    const finalRecipients = Array.from(
        new Set(
            recipients
                .map((item) => normalizeEmail(item))
                .filter(Boolean),
        ),
    );

    const targetRecipients =
        finalRecipients.length > 0 ? finalRecipients : [DEFAULT_QUOTE_REQUEST_RECEIVER_EMAIL];

    return sendSiteEmailRequest({
        to: targetRecipients,
        subject: getQuoteInquirySubject(payload),
        html: getQuoteInquiryEmailHtml(payload, requester, options?.variant || "standard"),
        replyTo: requester?.userEmail || payload.email,
    });
};
