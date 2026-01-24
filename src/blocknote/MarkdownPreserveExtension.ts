import { type BlockNoteEditor, type Block, type InlineContent } from "@blocknote/core";

/**
 * Standalone Markdown Exporter Utility.
 * Package this logic so users don't have to traverse content manually.
 */
export const MarkdownPreserve = {
    /**
     * One-call export function.
     * Call this from editor.onChange to get 1:1 markdown.
     */
    export(editor: BlockNoteEditor<any, any, any>): string {
        return this.serializeBlocks(editor.document as any);
    },

    serializeBlocks(blocks: Block<any, any, any>[]): string {
        // Standard block separation logic
        return blocks.map(block => this.serializeBlock(block)).join("\n");
    },

    serializeBlock(block: Block<any, any, any>): string {
        let prefix = "";

        switch (block.type) {
            case "heading":
                const level = (block.props as any).level || 1;
                prefix = "#".repeat(level) + " ";
                break;
            case "bulletListItem":
                prefix = "- ";
                break;
            case "numberedListItem":
                prefix = "1. ";
                break;
            case "checkListItem":
                prefix = (block.props as any).checked ? "- [x] " : "- [ ] ";
                break;
        }

        // Handle Empty Blocks (Empty Lines)
        // Simply returning a gap ensures the newline is preserved in the join.
        if (!block.content || (Array.isArray(block.content) && block.content.length === 0)) {
            return "";
        }

        const serializeContent = (content: InlineContent<any, any>[] | any): string => {
            if (typeof content === "string") return content;
            if (!Array.isArray(content)) return "";

            return content.map(item => {
                if (item.type === "text") {
                    let text = item.text;
                    if (item.styles.bold) text = `**${text}**`;
                    if (item.styles.italic) text = `*${text}*`;
                    if (item.styles.code) text = `\`${text}\``;
                    if (item.styles.strike) text = `~~${text}~~`;
                    return text;
                }

                if (item.type === "mention") {
                    const { name, category, value } = item.props;
                    return `[${name}](mention:${category}:${value})`;
                }

                if (item.type === "link") {
                    // @ts-ignore
                    return `[${serializeContent(item.content || "")}](${item.href || ""})`;
                }

                return "";
            }).join("");
        };

        const contentStr = serializeContent(block.content);

        let childrenStr = "";
        if (block.children && block.children.length > 0) {
            childrenStr = "\n" + this.serializeBlocks(block.children);
        }

        return prefix + contentStr + childrenStr + "\n";
    }
};
