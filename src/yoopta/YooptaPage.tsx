import { useState, useMemo, useEffect } from 'react';
import { computeXXHash, debounce } from '../utils';
import YooptaEditor, { createYooptaEditor, generateId, type YooptaContentValue } from '@yoopta/editor';
import { markdown } from '@yoopta/exports';
import { PLUGINS, TOOLS, MARKS } from './editorConfig';

// --- DATA ---
const CATEGORIES = [
  { id: 'files', name: 'Files', icon: '📄' },
  { id: 'mcp', name: 'MCPs', icon: '🤖' },
  { id: 'apps', name: 'Apps', icon: '📱' },
];

const ITEMS: Record<string, { id: string, name: string, path?: string }[]> = {
  files: [
    { id: 'f1', name: 'App.tsx', path: '/src/App.tsx' },
    { id: 'f2', name: 'index.css', path: '/src/index.css' },
    { id: 'f3', name: 'package.json', path: '/package.json' },
    { id: 'f4', name: 'App.tsx', path: '/src/nested_folder/App.tsx' },
  ],
  mcp: [
    { id: 'm1', name: 'Google Search' },
    { id: 'm2', name: 'Memory' },
    { id: 'm3', name: 'Filesystem' },
  ],
  apps: [
    { id: 'a1', name: 'Slack' },
    { id: 'a2', name: 'VS Code' },
    { id: 'a3', name: 'Chrome' },
  ],
};

const createInitialValue = (text: string): YooptaContentValue => {
  const rootId = generateId();
  return {
    [rootId]: {
      id: rootId,
      type: 'Paragraph',
      value: [{ id: generateId(), type: 'paragraph', children: [{ text }] }],
      meta: { order: 0, depth: 0 },
    },
  };
};

export default function YooptaPage() {
  const topEditor = useMemo(() => createYooptaEditor(), []);
  const [topContent, setTopContent] = useState<YooptaContentValue>(() => createInitialValue('Try typing @ to start...'));
  const [topMdOutput, setTopMdOutput] = useState('');
  const [editorHash, setEditorHash] = useState<string>("");
  const [debounceMs, setDebounceMs] = useState<number>(300);

  const bottomEditor = useMemo(() => createYooptaEditor(), []);
  const [bottomContent, setBottomContent] = useState<YooptaContentValue>(() => createInitialValue('Result loaded here.'));
  const [bottomMdInput, setBottomMdInput] = useState('# Exact Spacing Lab\n\n- Item 1\n\n&nbsp;\n\n- Item 2\n\n\n[App.tsx](mention:files:/src/App.tsx)\n\n- Item 3');

  const [mentionState, setMentionState] = useState<{
    pos: { top: number, left: number } | null;
    category: string | null;
  }>({ pos: null, category: null });

  const debouncedHash = useMemo(() => {
    const fn = async (content: string) => {
      const hash = await computeXXHash(content);
      setEditorHash(hash);
    };
    if (debounceMs <= 0) return fn;
    return debounce(fn, debounceMs);
  }, [debounceMs]);

  const handleTopEditorChange = (value: YooptaContentValue) => {
    setTopContent(value);
    try {
      const serialized = markdown.serialize(topEditor, value);
      setTopMdOutput(serialized);

      // Compute Hash of JSON content
      const jsonContent = JSON.stringify(value);
      debouncedHash(jsonContent);
    } catch (err) { console.error("Serialization error:", err); }
  };

  useEffect(() => {
    const handleMdInputToBottomEditor = () => {
      try {
        const processed = bottomMdInput
          .replace(/^\s*$/gm, '<div data-type="yoopta-spacer"></div>')
          .replace(/\n(?!\n)/g, '\n\n');

        const deserialized = markdown.deserialize(bottomEditor, processed);
        bottomEditor.setEditorValue(deserialized);
      } catch (err) {
        console.error("Optimized conversion failed:", err);
      }
    };
    handleMdInputToBottomEditor();
  }, [bottomMdInput, bottomEditor]);

  useEffect(() => {
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === '@') {
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
          const range = selection.getRangeAt(0);
          const rect = range.getBoundingClientRect();
          setMentionState({
            pos: { top: rect.bottom + window.scrollY + 5, left: rect.left + window.scrollX },
            category: null
          });
        }
      } else if (e.key === 'Escape') {
        setMentionState({ pos: null, category: null });
      }
    };
    window.addEventListener('keyup', handleKeyUp);
    return () => window.removeEventListener('keyup', handleKeyUp);
  }, []);

  const selectCategory = (catId: string) => {
    setMentionState(prev => ({ ...prev, category: catId }));
  };

  const selectItem = (item: { id: string, name: string, path?: string }) => {
    const cat = mentionState.category;
    const currentPath = topEditor.path.current;

    if (currentPath !== null && topEditor.children) {
      const blocks = Object.values(topEditor.children).sort((a, b) =>
        (a.meta?.order || 0) - (b.meta?.order || 0)
      );
      const currentBlock = blocks[currentPath];

      if (currentBlock) {
        const slate = topEditor.blockEditorsMap[currentBlock.id];
        if (slate) {
          topEditor.focusBlock(currentBlock.id);
          slate.deleteBackward('character');

          // [NEW] Using 'link' type for markdown support
          const mentionNode = {
            type: 'link',
            props: {
              url: `mention:${cat}:${item.path || item.id}`,
              target: '_self',
              rel: 'noopener noreferrer',
              nodeType: 'inline'
            },
            children: [{ text: item.name }]
          };

          // @ts-ignore
          slate.insertNodes(mentionNode);
          slate.insertText(' ');
        }
      }
    }

    setMentionState({ pos: null, category: null });
  };

  return (
    <div className="min-h-screen p-6 flex flex-col gap-6 bg-bg-deep text-text-main">
      <main className="flex flex-col gap-6 max-w-[1600px] mx-auto w-full">
        <section className="flex gap-x-2">
          <div className="w-1/2 flex flex-col bg-bg-card border border-white/10 rounded-xl overflow-hidden h-[600px]">
            <div className="px-5 py-3 bg-white/[0.02] border-b border-white/10 flex justify-between items-center">
              <h3 className="m-0 text-[10px] font-bold uppercase tracking-wider text-text-dim">
                1. Yoopta Editor (Source) {editorHash && <span className="ml-2 text-[10px] text-primary opacity-70">HASH: {editorHash}</span>}
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-text-dim tracking-wider uppercase">Debounce (ms):</span>
                <input
                  type="number"
                  value={debounceMs}
                  onChange={(e) => setDebounceMs(Number(e.target.value))}
                  className="w-24 bg-bg-input border border-white/10 text-white text-[11px] rounded px-2 py-1 outline-none transition-all focus:border-primary/50"
                />
              </div>
            </div>

            <div className="flex-1 p-5 overflow-y-auto bg-black/15 yoopta-editor">
              <YooptaEditor
                editor={topEditor}
                plugins={PLUGINS}
                tools={TOOLS}
                marks={MARKS}
                value={topContent}
                onChange={handleTopEditorChange}
                placeholder="Type @ to mention something..."
                className='w-full text-white pb-[100px]'
              />
            </div>
          </div>


          <div className="flex items-center h-fulljustify-center">
            <img src="public/arrow.png" className="w-8 h-8" alt="" />
          </div>

          <div className="w-1/2 flex flex-col bg-bg-card border border-white/10 rounded-xl overflow-hidden h-[600px]">
            <div className="px-5 py-3 bg-white/[0.02] border-b border-white/10 flex justify-between items-center">
              <h3 className="m-0 text-[10px] font-bold uppercase tracking-wider text-text-dim">2. Markdown Output</h3>
            </div>
            <div className="flex-1 p-5 overflow-y-auto bg-black/15">
              <code className="font-mono text-[#4ade80] whitespace-pre-wrap text-[13px] leading-relaxed">
                {topMdOutput || "Write in Pane 1..."}
              </code>
            </div>
          </div>
        </section>

        <div className="flex items-center gap-4 opacity-10 py-2">
          <div className="flex-1 h-px bg-white"></div>
          <span className="text-white text-sm">↔</span>
          <div className="flex-1 h-px bg-white"></div>
        </div>

        <section className="flex gap-x-2">
          <div className="w-1/2 flex flex-col bg-bg-card border border-white/10 rounded-xl overflow-hidden h-[600px]">
            <div className="px-5 py-3 bg-white/[0.02] border-b border-white/10 flex justify-between items-center">
              <h3 className="m-0 text-[10px] font-bold uppercase tracking-wider text-text-dim">3. Markdown Writer (Source)</h3>
            </div>
            <div className="flex-1 bg-black/15">
              <textarea
                className="w-full h-full bg-transparent border-none text-white font-mono text-[13px] p-5 outline-none resize-none leading-relaxed"
                value={bottomMdInput}
                onChange={(e) => setBottomMdInput(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center h-fulljustify-center">
            <img src="public/arrow.png" className="w-8 h-8" alt="" />
          </div>

          <div className="w-1/2 flex flex-col bg-bg-card border border-white/10 rounded-xl overflow-hidden h-[600px]">
            <div className="px-5 py-3 bg-white/[0.02] border-b border-white/10 flex justify-between items-center">
              <h3 className="m-0 text-[10px] font-bold uppercase tracking-wider text-text-dim">4. Yoopta Render (Import Output)</h3>
            </div>
            <div className="flex-1 p-5 overflow-y-auto bg-black/15 yoopta-editor">
              <YooptaEditor
                editor={bottomEditor}
                plugins={PLUGINS}
                tools={TOOLS}
                marks={MARKS}
                value={bottomContent}
                onChange={setBottomContent}
                className='w-full text-white pb-[100px]'

              />
            </div>
          </div>
        </section>
      </main>

      {mentionState.pos && (
        <div
          className="fixed z-[10000] bg-bg-input border border-white/20 rounded-xl w-[260px] shadow-[0_30px_60px_rgba(0,0,0,0.9)] overflow-hidden"
          style={{ top: mentionState.pos.top, left: mentionState.pos.left }}
        >
          <div className="p-3 text-[10px] font-black uppercase text-primary border-b border-white/10">
            {mentionState.category ? `Selecting ${mentionState.category}` : 'Mention'}
          </div>
          <div className="flex flex-col">
            {!mentionState.category ? (
              CATEGORIES.map(cat => (
                <div
                  key={cat.id}
                  className="px-4 py-3 cursor-pointer flex justify-between items-center hover:bg-primary hover:text-white transition-colors group"
                  onClick={() => selectCategory(cat.id)}
                >
                  <span className="text-sm">{cat.icon} {cat.name}</span>
                  <span className="text-[9px] font-bold opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-tighter">Select</span>
                </div>
              ))
            ) : (
              ITEMS[mentionState.category].map(item => (
                <div
                  key={item.id}
                  className="px-4 py-3 cursor-pointer flex justify-between items-center hover:bg-primary hover:text-white transition-colors group"
                  onClick={() => selectItem(item)}
                >
                  <span className="text-sm">{item.name}</span>
                  <span className="text-[9px] font-bold opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-tighter">Insert</span>
                </div>
              ))
            )}
          </div>
          {mentionState.category && (
            <div
              className="px-4 py-2 text-[10px] font-bold text-text-dim hover:text-text-main cursor-pointer border-t border-white/10 transition-colors"
              onClick={() => setMentionState(prev => ({ ...prev, category: null }))}
            >
              ← Back
            </div>
          )}
        </div>
      )}
    </div>
  );
}
