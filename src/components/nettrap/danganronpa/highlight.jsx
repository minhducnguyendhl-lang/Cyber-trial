const DEFAULT_KEYWORDS = [
  'OTP', 'mã OTP', 'mật khẩu', 'liên kết', 'xác minh', 'chuyển tiền', 'gấp',
  'bí mật', 'tài khoản', 'đe dọa', 'phí', 'tên miền', 'hủy hồ sơ', '10 phút',
  'học bổng', 'khôi phục', 'cảnh báo', 'lừa đảo', 'giả mạo', 'khẩn cấp',
  'bằng chứng', 'nhật ký', 'nguồn', 'bản gốc', 'không có phiên', 'trích xuất',
  'dịch vụ', 'cán bộ', 'an toàn', 'khoảng thời gian'
];

export function highlightSuspiciousText(text = '', keywords = DEFAULT_KEYWORDS) {
  if (!text || !keywords.length) return [{ type: 'text', value: text }];
  const escaped = keywords
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!escaped.length) return [{ type: 'text', value: text }];
  const re = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = [];
  let last = 0;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push({ type: 'text', value: text.slice(last, m.index) });
    parts.push({ type: 'hit', value: m[0] });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ type: 'text', value: text.slice(last) });
  return parts.length ? parts : [{ type: 'text', value: text }];
}

export function DRHighlightedText({ text = '', enabled = false, className = '' }) {
  if (!enabled) return text;
  const parts = highlightSuspiciousText(text);
  return parts.map((p, i) => p.type === 'hit'
    ? <mark key={i} className={`dr-keyword ${className}`.trim()}>{p.value}</mark>
    : <span key={i}>{p.value}</span>
  );
}
