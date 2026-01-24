import { createBlockConfig, createBlockSpec, parseDefaultProps, addDefaultPropsExternalHTML } from "@blocknote/core";

/**
 * Standard-compliant Custom Paragraph block.
 * This ensures 1:1 round-trip preservation of whitespace and vertical gaps.
 */
export const CustomParagraphConfig = createBlockConfig(() => ({
    type: "paragraph" as const,
    propSchema: {
        backgroundColor: { default: "default" as const },
        textColor: { default: "default" as const },
        textAlignment: { default: "left" as const, values: ["left", "center", "right", "justify"] as const },
    },
    content: "inline" as const,
}));

export const CustomParagraph = createBlockSpec(
    CustomParagraphConfig,
    {
        meta: {
            isolating: false,
        },
        /**
         * IMPORT (Markdown -> HTML -> Blocks)
         * Removes the native .trim() filter to allow empty lines to be imported as editable gaps.
         */
        parse: (element) => {
            // Accept standard P tags and DIVs that might come from custom Markdown processors
            if (element.tagName !== "P" && element.tagName !== "DIV") {
                return undefined;
            }
            // NATIVE FIX: Always allow creation even if text is empty.
            return parseDefaultProps(element);
        },
        /**
         * UI RENDER (Editor View)
         * pre-wrap ensures horizontal raw spaces are visible.
         */
        render: () => {
            const dom = document.createElement("p");
            dom.className = "bn-paragraph";
            dom.style.whiteSpace = "pre-wrap";
            return {
                dom,
                contentDOM: dom,
            };
        },
        /**
         * EXPORT (Blocks -> HTML -> Markdown)
         * Surgically inserts \u00A0 in empty paragraphs so standard exporters keep the line.
         */
        toExternalHTML: (block: any) => {
            const dom = document.createElement("p");
            dom.className = "bn-paragraph";
            dom.style.whiteSpace = "pre-wrap";
            addDefaultPropsExternalHTML(block.props, dom);

            const isEmpty = !block.content || (Array.isArray(block.content) && block.content.length === 0);

            if (isEmpty) {
                // [FIX] Signal a blank line to the markdown pipeline.
                dom.textContent = "\u00A0";
                // Return without contentDOM to ensure the text node is the only content.
                return { dom };
            }

            return {
                dom,
                contentDOM: dom,
            };
        },
        runsBefore: ["default"],
    }
);
