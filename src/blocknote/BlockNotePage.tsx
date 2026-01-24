import { useState, useEffect } from "react";
import { BlockNoteSchema, defaultBlockSpecs, defaultInlineContentSpecs } from "@blocknote/core";
import { BlockNoteView } from "@blocknote/mantine";
import { useCreateBlockNote } from "@blocknote/react";
import { MantineProvider } from "@mantine/core";
import "@blocknote/mantine/style.css";
import "@mantine/core/styles.css";

import { Mention } from "./MentionInlineContent";
import { MentionSuggestionMenuController } from "./MentionSuggestionMenuController";
import { CustomParagraph } from "./CustomParagraph";

const schema = BlockNoteSchema.create({
  blockSpecs: {
    ...defaultBlockSpecs,
    // Custom Paragraph handles both IMPORT (parse) and EXPORT (toExternalHTML)
    paragraph: CustomParagraph(),
  },
  inlineContentSpecs: {
    ...defaultInlineContentSpecs,
    mention: Mention,
  },
});

export default function BlockNotePage() {
  const [markdownOutput, setMarkdownOutput] = useState("");
  const [markdownInput, setMarkdownInput] = useState("# Standard Preservation\n\nWord1    Word2\n\n \n\nWord3");

  const editor = useCreateBlockNote({
    schema,
    animations: false,
    _tiptapOptions: {
      parseOptions: {
        preserveWhitespace: "w",
      }
    },
  });

  useEffect(() => {
    if (editor) {
      editor.onChange(() => {
        console.log("Editor changed", editor.document);
        const updateMarkdown = async () => {
          const markdown = await editor.blocksToMarkdownLossy(editor.document);
          // const markdown = await MarkdownPreserve.export(editor);

          setMarkdownOutput(markdown);
        };
        updateMarkdown();
      });
    }
  }, [editor]);

  const handleConvert = async () => {
    // STANDARD WAY: Uses the editor's native parse rules
    const blocks = await editor.tryParseMarkdownToBlocks(markdownInput);
    editor.replaceBlocks(editor.document, blocks);
  };

  return (
    <MantineProvider>
      <div className="workspace-container" style={{ padding: "20px" }}>
        <main className="panes-grid">
          <section className="phase-row">
            <div className="pane-card glass-panel" style={{ height: "600px" }}>
              <div className="pane-header">
                <h3>1. BlockNote Editor</h3>
              </div>
              <div className="editor-wrapper" style={{ background: "#fff", color: "#000", padding: "1rem", borderRadius: "8px", overflow: "hidden" }}>
                {/* Ensure slashMenu is true and controller is correctly mounted */}
                <BlockNoteView editor={editor} theme="light" slashMenu={true}>
                  <MentionSuggestionMenuController
                    triggerCharacter={"@"}
                  />
                </BlockNoteView>
              </div>
            </div>

            <div className="pane-card glass-panel" style={{ height: "600px" }}>
              <div className="pane-header"><h3>2. Markdown Output</h3></div>
              <div className="output-wrapper">
                <code className="code-block markdown-output">
                  {markdownOutput || "Type in Editor..."}
                </code>
              </div>
            </div>
          </section>

          <div className="separator"><div className="line"></div><span className="sep-icon">↔</span><div className="line"></div></div>

          <section className="phase-row">
            <div className="pane-card glass-panel" style={{ height: "400px" }}>
              <div className="pane-header">
                <h3>3. Markdown Writer</h3>
                <button onClick={handleConvert} className="action-btn">Convert to Editor →</button>
              </div>
              <div className="editor-wrapper">
                <textarea
                  className="raw-textarea"
                  style={{ height: "100%", padding: "1rem" }}
                  value={markdownInput}
                  onChange={(e) => setMarkdownInput(e.target.value)}
                />
              </div>
            </div>

            <div className="pane-card glass-panel" style={{ height: "400px" }}>
              <div className="pane-header"><h3>Instructions</h3></div>
              <div className="editor-wrapper" style={{ padding: "1.5rem" }}>
                <ul style={{ color: "var(--text-dim)", fontSize: "0.9rem", lineHeight: "1.6" }}>
                  <li>Type <strong>@</strong> to open the custom menu.</li>
                  <li><strong>Nested UI:</strong> Click or use Arrow Keys + Enter to select a Category.</li>
                  <li>The menu stays open and transitions to the items list!</li>
                  <li>Press <strong>Backspace</strong> when query is empty to go back to categories.</li>
                  <li>Press <strong>Esc</strong> to close the menu.</li>
                  <li>Markdown format: <code>[Label](mention:cat:val)</code></li>
                </ul>
              </div>
            </div>
          </section>
        </main>
      </div>
    </MantineProvider>
  );
}
