import { useState, useEffect, useMemo } from "react";
import { computeXXHash, debounce } from "../utils";
import { BlockNoteSchema, defaultBlockSpecs, defaultInlineContentSpecs } from "@blocknote/core";
import { BlockNoteView, darkDefaultTheme, type Theme } from "@blocknote/mantine";
import { useCreateBlockNote } from "@blocknote/react";
import { MantineProvider } from "@mantine/core";
import "@blocknote/mantine/style.css";
import "@mantine/core/styles.css";

const customTheme = {
  ...darkDefaultTheme,
  colors: {
    ...darkDefaultTheme.colors,
    editor: {
      text: "#ffffff",
      background: "transparent",
    },
    sideMenu: "#1e293b",
    highlights: darkDefaultTheme.colors.highlights,
  },
} satisfies Theme;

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
  const [editorHash, setEditorHash] = useState<string>("");
  const [debounceMs, setDebounceMs] = useState<number>(300);

  const editor = useCreateBlockNote({
    schema,
    animations: false,
    _tiptapOptions: {
      parseOptions: {
        preserveWhitespace: "full",
      }
    },
  });

  const resultEditor = useCreateBlockNote({
    schema,
    animations: false,
    _tiptapOptions: {
      parseOptions: {
        preserveWhitespace: "full",
      }
    },
  });

  const debouncedHash = useMemo(() => {
    const fn = async (content: string) => {
      const hash = await computeXXHash(content);
      setEditorHash(hash);
    };
    if (debounceMs <= 0) return fn;
    return debounce(fn, debounceMs);
  }, [debounceMs]);

  useEffect(() => {
    if (editor) {
      editor.onChange(() => {
        const updateMarkdown = async () => {
          const markdown = await editor.blocksToMarkdownLossy(editor.document);
          setMarkdownOutput(markdown);

          // Compute Hash of JSON content
          const jsonContent = JSON.stringify(editor.document);
          debouncedHash(jsonContent);
        };
        updateMarkdown();
      });
    }
  }, [editor, debouncedHash]);

  useEffect(() => {
    const handleConvert = async () => {
      if (resultEditor) {
        // Convert Pane 3 (markdownInput) to blocks and show in Pane 4 (resultEditor)
        const blocks = await resultEditor.tryParseMarkdownToBlocks(markdownInput);
        resultEditor.replaceBlocks(resultEditor.document, blocks);
      }
    };
    handleConvert();
  }, [markdownInput, resultEditor]);

  return (
    <MantineProvider>
      <div className="min-h-screen p-6 flex flex-col gap-6 bg-bg-deep text-text-main">
        <main className="flex flex-col gap-6 max-w-[1600px] mx-auto w-full">
          <section className="flex gap-x-2">
            <div className="w-1/2 flex flex-col bg-bg-card border border-white/10 rounded-xl overflow-hidden h-[600px]">
              <div className="px-5 py-3 bg-white/[0.02] border-b border-white/10 flex justify-between items-center">
                <h3 className="m-0 text-[10px] font-bold uppercase tracking-wider text-text-dim">
                  1. BlockNote Editor {editorHash && <span className="ml-2 text-[10px] text-primary opacity-70">HASH: {editorHash}</span>}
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
              <div className="flex-1 overflow-y-auto bg-black/15 p-4 rounded-b-lg">
                <BlockNoteView editor={editor} theme={customTheme} slashMenu={true}>
                  <MentionSuggestionMenuController triggerCharacter={"@"} />
                </BlockNoteView>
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
                  {markdownOutput || "Type in Editor..."}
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
                <h3 className="m-0 text-[10px] font-bold uppercase tracking-wider text-text-dim">3. Markdown Writer</h3>
              </div>
              <div className="flex-1 bg-black/15">
                <textarea
                  className="w-full h-full bg-transparent border-none text-white font-mono text-[13px] p-5 outline-none resize-none leading-relaxed"
                  value={markdownInput}
                  onChange={(e) => setMarkdownInput(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center h-fulljustify-center">
              <img src="public/arrow.png" className="w-8 h-8" alt="" />
            </div>

            <div className="w-1/2 flex flex-col bg-bg-card border border-white/10 rounded-xl overflow-hidden h-[600px]">
              <div className="px-5 py-3 bg-white/[0.02] border-b border-white/10 flex justify-between items-center">
                <h3 className="m-0 text-[10px] font-bold uppercase tracking-wider text-text-dim">4. BlockNote Render (Import Output)</h3>
              </div>
              <div className="flex-1 overflow-y-auto bg-black/15 p-4 rounded-b-lg">
                <BlockNoteView editor={resultEditor} theme={customTheme} />
              </div>
            </div>
          </section>
        </main>
      </div>
    </MantineProvider>
  );
}
