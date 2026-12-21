const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://scai.sr";

export function emailWrapper(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f8fafd;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafd;padding:32px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;">
            <tr>
              <td style="background:#2B3990;padding:20px 28px;">
                <span style="color:#ffffff;font-size:18px;font-weight:bold;">SCAI</span>
                <span style="color:#00AEEF;font-size:14px;margin-left:6px;">Suriname Chartered Accountants Institute</span>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;color:#111827;font-size:14px;line-height:1.6;">
                <h1 style="font-size:18px;color:#2B3990;margin:0 0 16px;">${title}</h1>
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:20px 28px;background:#f8fafd;color:#4B5563;font-size:12px;">
                SCAI &middot; <a href="mailto:info@scai.sr" style="color:#0075BE;">info@scai.sr</a> &middot;
                <a href="${SITE_URL}" style="color:#0075BE;">${SITE_URL}</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
