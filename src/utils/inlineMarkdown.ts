/**
 * Render a small, safe subset of inline markdown for recipe steps:
 * **bold**, *italic*, `code` (shown as a highlighted amount) and
 * [[slug|Label]] links to other recipes.
 * Everything else is HTML-escaped first.
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderInlineMarkdown(
  text: string,
  options: { scaleAmounts?: boolean } = {}
): string {
  const amountTag = options.scaleAmounts
    ? '<strong class="scalable-amount text-ctp-peach" data-original="$1">$1</strong>'
    : '<strong class="text-ctp-peach">$1</strong>';

  return escapeHtml(text)
    .replace(
      /\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g,
      '<a class="underline text-ctp-mauve" href="/recipes/$1">$2</a>'
    )
    .replace(/`([^`]+)`/g, amountTag)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^\*\s][^*]*)\*/g, '$1<em>$2</em>');
}

/** Show [[slug|Label]] links as their label, keeping amounts marked. */
export function plainText(text: string): string {
  return text.replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, '$1');
}

/** Strip inline markdown markers, for plain-text contexts like JSON-LD. */
export function stripInlineMarkdown(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
}
