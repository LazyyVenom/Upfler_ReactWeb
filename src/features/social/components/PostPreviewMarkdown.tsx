import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";

export default function PostPreviewMarkdown({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkBreaks]}
      components={{ img: ({ alt }) => (alt ? <span>{alt}</span> : null) }}
    >
      {content}
    </ReactMarkdown>
  );
}
