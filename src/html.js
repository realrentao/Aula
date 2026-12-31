/** HTML 转义与安全链接助手。 */

const entities = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => entities[char]);
}

/** 仅允许被转义后的轻量强调：**粗体** 与 _斜体_。 */
export function inline(value) {
  return escapeHtml(value)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])_(.+?)_(?=[\s).,;:!?，。；：！？]|$)/g, '$1<em>$2</em>')
    .replace(/\n/g, '<br>');
}

export function safeUrl(value) {
  try {
    const url = new URL(value);
    if (['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol)) return url.href;
  } catch {
    // fall through
  }
  return '#';
}
