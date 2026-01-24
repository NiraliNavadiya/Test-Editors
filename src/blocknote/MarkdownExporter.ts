// import { createExternalHTMLExporter, cleanHTMLToMarkdown, type BlockNoteEditor } from "@blocknote/core";

// /**
//  * Standard-compliant Markdown Exporter Wrapper.
//  * 
//  * This utility uses the library's official components to ensure
//  * all block types and mentions are handled according to the schema.
//  * 
//  * It adds a high-performance regex pass to protect whitespace
//  * sequence before the HTML is collapsed by the markdown converter.
//  */
// export const MarkdownPreserve = {
//     /**
//      * One-call export function.
//      * Call this from editor.onChange to get 1:1 markdown.
//      */
//     async export(editor: BlockNoteEditor<any, any, any>): Promise<string> {
//         // 1. Get raw HTML using the official library exporter
//         // This respects our CustomParagraph.toExternalHTML rules.
//         const exporter = createExternalHTMLExporter(editor.pmSchema, editor);
//         const html = exporter.exportBlocks(editor.document);

//         // 2. Protect multi-space sequences using standard &nbsp; entity.
//         // This is a "Standard Way" to signal preservation to HTML parsers.
//         const protectedHtml = html.replace(/ {2,}/g, (match) => {
//             return "&nbsp;".repeat(match.length);
//         });

//         // 3. Convert to Markdown using the official library's clean converter
//         return cleanHTMLToMarkdown(protectedHtml);
//     }
// };
