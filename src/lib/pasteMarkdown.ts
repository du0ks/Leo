// A line made only of --- or === (3 or more). In Markdown, such a line right
// under a paragraph turns that paragraph into a heading (a "setext" heading).
// In notes these lines are meant as separators, so we make them dividers.
const RULE_LINE = /^ {0,3}(?:-{3,}|={3,})[ \t]*$/;
const FENCE_LINE = /^ {0,3}(`{3,}|~{3,})/;

/**
 * Rewrites pasted Markdown so --- / === separator lines become dividers
 * instead of turning the text above them into a heading. Fenced code is
 * left untouched.
 */
export function normalizePastedMarkdown(markdown: string): string {
    const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
    const out: string[] = [];
    let fence: string | null = null;

    for (const line of lines) {
        const fenceMatch = line.match(FENCE_LINE);
        if (fenceMatch) {
            const marker = fenceMatch[1];
            if (fence === null) {
                fence = marker;
            } else if (marker[0] === fence[0] && marker.length >= fence.length) {
                fence = null;
            }
            out.push(line);
            continue;
        }

        if (fence === null && RULE_LINE.test(line)) {
            // A trailing "\" (hard line break) would show up literally once
            // the paragraph ends here.
            if (out.length > 0) {
                out[out.length - 1] = out[out.length - 1].replace(/\\$/, '');
            }
            // Blank lines around "---" make it a divider, never a heading.
            out.push('', '---', '');
            continue;
        }

        out.push(line);
    }

    return out.join('\n');
}
