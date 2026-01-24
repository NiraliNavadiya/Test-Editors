import { createReactInlineContentSpec } from "@blocknote/react";
import { MentionComponent } from "./MentionComponent";

/**
 * Custom inline content for hierarchical @mentions in BlockNote
 */
export const Mention = createReactInlineContentSpec(
    {
        type: "mention",
        propSchema: {
            name: { default: "" },
            category: { default: "" },
            value: { default: "" },
        },
        content: "none",
    },
    {
        render: (props) => (
            <MentionComponent props={props.inlineContent.props} />
        ),
        /**
         * Serializes to a React component for markdown conversion.
         * Rendering an <a> tag with the 'mention:' protocol ensures
         * BlockNote's markdown exporter converts it to [Label](mention:category:value).
         */
        //  mardwon export 
        toExternalHTML: (props) => {
            const { name, category, value } = props.inlineContent.props;
            return (
                <a href={`mention:${category}:${value}`} rel="noopener noreferrer">
                    {name}
                </a>
            );
        },
        /**
         * Parses from HTML (generated during markdown deserialization).
         */
        //  mardwon import 
        parse: (el) => {
            if (el.nodeName === "A") {
                const href = el.getAttribute("href") || "";
                if (href.startsWith("mention:")) {
                    const parts = href.split(":");
                    const category = parts[1] || "";
                    const value = parts.slice(2).join(":") || "";
                    return {
                        name: el.textContent || "",
                        category,
                        value,
                    };
                }
            }
            return undefined;
        },
    }
);
