// Pure-React Markdown renderer (tanpa dangerouslySetInnerHTML)
// Mendukung bold, italic, inline code, code block, heading, bullet list, numbered list.

function renderInline(text, keyPrefix = 'i') {
  const tokens = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g;
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    const raw = match[0];
    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push(
        <strong key={`${keyPrefix}-${idx++}`} className="font-semibold text-[#18181b]">
          {raw.slice(2, -2)}
        </strong>
      );
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push(
        <code
          key={`${keyPrefix}-${idx++}`}
          className="rounded bg-[#f0f0ec] px-1.5 py-0.5 font-mono text-[13px] text-[#1f3a5f]"
        >
          {raw.slice(1, -1)}
        </code>
      );
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push(
        <em key={`${keyPrefix}-${idx++}`} className="italic">
          {raw.slice(1, -1)}
        </em>
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

export default function MessageContent({ content }) {
  const blocks = [];
  const lines = String(content || '').split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push(
        <div
          key={`code-${i}`}
          className="my-3 w-full max-w-full overflow-hidden rounded-xl border border-[#e5e5e0] bg-[#f6f6f4]"
        >
          {lang && (
            <div className="border-b border-[#e5e5e0] px-3 py-1.5 text-[11px] font-medium text-[#6b7280]">
              {lang}
            </div>
          )}
          <pre className="w-full max-w-full overflow-x-auto p-3.5 font-mono text-[13px] leading-relaxed text-[#18181b]">
            <code>{codeLines.join('\n')}</code>
          </pre>
        </div>
      );
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const cls =
        level === 1
          ? 'mt-4 mb-2 text-lg font-semibold text-[#18181b]'
          : 'mt-3.5 mb-1.5 text-[15px] font-semibold text-[#18181b]';
      blocks.push(
        <p key={`h-${i}`} className={cls}>
          {renderInline(headingMatch[2], `h-${i}`)}
        </p>
      );
      i++;
      continue;
    }

    // Numbered list
    if (/^\d+\.\s+/.test(line.trim())) {
      const items = [];
      const startIndex = i;
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol
          key={`ol-${startIndex}`}
          className="my-2.5 list-decimal space-y-1.5 pl-5 text-[15px] leading-[1.65] text-[#27272a] marker:font-medium marker:text-[#6b7280]"
        >
          {items.map((item, idx) => (
            <li key={idx} className="pl-1">
              {renderInline(item, `ol-${startIndex}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Bullet list
    if (/^[-*]\s+/.test(line.trim())) {
      const items = [];
      const startIndex = i;
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul
          key={`ul-${startIndex}`}
          className="my-2.5 list-disc space-y-1.5 pl-5 text-[15px] leading-[1.65] text-[#27272a] marker:text-[#9ca3af]"
        >
          {items.map((item, idx) => (
            <li key={idx} className="pl-1">
              {renderInline(item, `ul-${startIndex}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Paragraph (kumpulkan baris berurutan sampai baris kosong/blok khusus)
    const paraLines = [];
    const startIndex = i;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('```') &&
      !/^(#{1,3})\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push(
      <p
        key={`p-${startIndex}`}
        className="my-2 whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-[15px] leading-[1.65] text-[#27272a] first:mt-0 last:mb-0"
      >
        {renderInline(paraLines.join('\n'), `p-${startIndex}`)}
      </p>
    );
  }

  return <div className="w-full max-w-full min-w-0 break-words [overflow-wrap:anywhere]">{blocks}</div>;
}
