import { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Bold,
  CheckSquare,
  Code,
  Columns2,
  Edit3,
  Eye,
  Heading2,
  List,
  Table,
} from 'lucide-react';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeightClass?: string;
}

type ViewMode = 'write' | 'split' | 'preview';

export function MarkdownEditor({
  value,
  onChange,
  placeholder = 'Viết ghi chú bằng Markdown (hỗ trợ tiêu đề, bảng, checklist - [ ])...',
  minHeightClass = 'min-h-[340px]',
}: MarkdownEditorProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertSnippet = (before: string, after = '', sample = '') => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${before}${sample}${after}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || sample;
    const next =
      value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + before.length + selected.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-input">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-elevated/70 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            title="Tiêu đề"
            onClick={() => insertSnippet('\n## ', '', 'Tiêu đề mục')}
            className="cv-btn cv-btn-ghost p-1.5"
          >
            <Heading2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="In đậm"
            onClick={() => insertSnippet('**', '**', 'chữ đậm')}
            className="cv-btn cv-btn-ghost p-1.5"
          >
            <Bold className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Danh sách"
            onClick={() => insertSnippet('\n- ', '', 'Mục mới')}
            className="cv-btn cv-btn-ghost p-1.5"
          >
            <List className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Checklist"
            onClick={() => insertSnippet('\n- [ ] ', '', 'Việc cần làm')}
            className="cv-btn cv-btn-ghost p-1.5"
          >
            <CheckSquare className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Code"
            onClick={() => insertSnippet('`', '`', 'sider.ini')}
            className="cv-btn cv-btn-ghost p-1.5"
          >
            <Code className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Bảng"
            onClick={() =>
              insertSnippet(
                '\n| Cột 1 | Cột 2 |\n| --- | --- |\n| Giá trị | Ghi chú |\n',
                ''
              )
            }
            className="cv-btn cv-btn-ghost p-1.5"
          >
            <Table className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center rounded-md border border-line bg-input p-0.5 text-xs">
          {(
            [
              { id: 'write', label: 'Soạn', icon: Edit3 },
              { id: 'split', label: 'Song song', icon: Columns2 },
              { id: 'preview', label: 'Xem trước', icon: Eye },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = viewMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                className={`flex items-center gap-1 rounded px-2 py-1 transition-colors ${
                  active
                    ? 'bg-accent text-accent-contrast font-semibold'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        className={`grid ${
          viewMode === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
        } divide-y divide-line lg:divide-x lg:divide-y-0`}
      >
        {(viewMode === 'write' || viewMode === 'split') && (
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={`${minHeightClass} w-full resize-y bg-transparent p-4 font-mono text-xs leading-relaxed text-ink focus:outline-none`}
          />
        )}

        {(viewMode === 'preview' || viewMode === 'split') && (
          <div
            className={`${minHeightClass} overflow-y-auto bg-surface/40 p-4`}
          >
            {value.trim() ? (
              <div className="cv-markdown">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {value}
                </ReactMarkdown>
              </div>
            ) : (
              <p className="text-xs italic text-ink-muted">
                Chưa có nội dung để xem trước...
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
