import React from "react";

export type MentionProps = {
    name: string;
    category: string;
    value: string;
};

export const MentionComponent: React.FC<{ props: MentionProps }> = ({ props }) => {
    const { name, category } = props;

    const getCategoryColor = (cat: string) => {
        switch (cat.toLowerCase()) {
            case "files":
                return "#f59e0b"; // Orange
            case "mcp":
                return "#6366f1"; // Indigo
            case "apps":
                return "#10b981"; // Emerald
            default:
                return "#6b7280"; // Gray
        }
    };

    return (
        <span
            className="mention-tag"
            style={{
                display: "inline-flex",
                alignItems: "center",
                backgroundColor: getCategoryColor(category),
                color: "white",
                padding: "2px 8px",
                borderRadius: "4px",
                fontSize: "0.9em",
                fontWeight: 600,
                margin: "0 2px",
                userSelect: "none",
                cursor: "default",
            }}
        >
            {name}
        </span>
    );
};
