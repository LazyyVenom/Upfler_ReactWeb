import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function PostPreviewMarkdown({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{ img: ({ alt }) => (alt ? <span>{alt}</span> : null) }}
    >
      {content}
    </ReactMarkdown>
  );
}
