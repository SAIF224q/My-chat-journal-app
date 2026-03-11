import MarkdownIt from "markdown-it";

const wikiPattern = /\[\[([^[\]]+)\]\]/g;

export const markdown = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true,
});

export function renderMarkdown(content: string) {
  const transformed = content.replace(wikiPattern, (_match, target) => {
    const encodedTarget = encodeURIComponent(String(target).trim());
    return `[${target}](chatdiary://note/${encodedTarget})`;
  });

  return markdown.render(transformed);
}
