import { useState, useMemo, useEffect } from 'react';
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

  const bottomEditor = useMemo(() => createYooptaEditor(), []);
  const [bottomContent, setBottomContent] = useState<YooptaContentValue>(() => createInitialValue('Result loaded here.'));
  const [bottomMdInput, setBottomMdInput] = useState('# Exact Spacing Lab\n\n- Item 1\n\n&nbsp;\n\n- Item 2\n\n\n[App.tsx](mention:files:/src/App.tsx)\n\n- Item 3');

  const [mentionState, setMentionState] = useState<{
    pos: { top: number, left: number } | null;
    category: string | null;
  }>({ pos: null, category: null });

  const handleTopEditorChange = (value: YooptaContentValue) => {
    console.log("\n\n\nTop editor changed", value);
    setTopContent(value);
    try {
      const serialized = markdown.serialize(topEditor, value);
      setTopMdOutput(serialized);
    } catch (err) { console.error("Serialization error:", err); }
  };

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
    <div className="workspace-container">
      <main className="panes-grid">
        <section className="phase-row">
          <div className="pane-card glass-panel">
            <div className="pane-header"><h3>1. Yoopta Editor (Source)</h3></div>
            <div className="editor-wrapper">
              <YooptaEditor
                editor={topEditor}
                plugins={PLUGINS}
                tools={TOOLS}
                marks={MARKS}
                value={topContent}
                onChange={handleTopEditorChange}
                placeholder="Type @ to mention something..."
                style={{
                  width: '100%',
                  color: 'white',
                  paddingBottom: '100px',
                }}
              />
            </div>
          </div>

          <div className="pane-card glass-panel">
            <div className="pane-header"><h3>2. Markdown Output</h3></div>
            <div className="output-wrapper">
              <code className="code-block markdown-output">
                {topMdOutput || "Write in Pane 1..."}
              </code>
            </div>
          </div>
        </section>

        <div className="separator"><div className="line"></div><span className="sep-icon">↔</span><div className="line"></div></div>

        <section className="phase-row">
          <div className="pane-card glass-panel">
            <div className="pane-header">
              <h3>3. Markdown Writer (Source)</h3>
              <button onClick={handleMdInputToBottomEditor} className="action-btn">Convert to Editor →</button>
            </div>
            <div className="editor-wrapper">
              <textarea
                className="raw-textarea"
                value={bottomMdInput}
                onChange={(e) => setBottomMdInput(e.target.value)}
              />
            </div>
          </div>

          <div className="pane-card glass-panel">
            <div className="pane-header"><h3>4. Yoopta Render (Import Output)</h3></div>
            <div className="editor-wrapper">
              <YooptaEditor
                editor={bottomEditor}
                plugins={PLUGINS}
                tools={TOOLS}
                marks={MARKS}
                value={bottomContent}
                onChange={setBottomContent}
                style={{
                  width: '100%',
                  color: 'white',
                  paddingBottom: '100px',
                }}
              />
            </div>
          </div>
        </section>
      </main>

      {mentionState.pos && (
        <div className="mention-popup" style={{ top: mentionState.pos.top, left: mentionState.pos.left }}>
          <div className="popup-title">
            {mentionState.category ? `Selecting ${mentionState.category}` : 'Mention'}
          </div>
          <div className="popup-items">
            {!mentionState.category ? (
              CATEGORIES.map(cat => (
                <div key={cat.id} className="popup-item" onClick={() => selectCategory(cat.id)}>
                  <span className="item-name">{cat.icon} {cat.name}</span>
                  <span className="item-type">SELECT</span>
                </div>
              ))
            ) : (
              ITEMS[mentionState.category].map(item => (
                <div key={item.id} className="popup-item" onClick={() => selectItem(item)}>
                  <span className="item-name">{item.name}</span>
                  <span className="item-type">INSERT</span>
                </div>
              ))
            )}
          </div>
          {mentionState.category && (
            <div className="popup-footer" onClick={() => setMentionState(prev => ({ ...prev, category: null }))}>
              ← Back
            </div>
          )}
        </div>
      )}
    </div>
  );
}
