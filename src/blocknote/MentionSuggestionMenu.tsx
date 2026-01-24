import React, { useState, useEffect, useMemo } from "react";
import { type BlockNoteEditor } from "@blocknote/core";
import { Box, Text, ActionIcon } from "@mantine/core";
import { ChevronRight, ChevronLeft } from "lucide-react";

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

type MentionSuggestionMenuProps = {
    editor: BlockNoteEditor<any, any, any>;
    closeMenu: () => void;
    clearQuery: () => void;
    query: string;
};

export const MentionSuggestionMenu: React.FC<MentionSuggestionMenuProps> = ({
    editor,
    closeMenu,
    clearQuery,
    query,
}) => {
    const [level, setLevel] = useState<"categories" | "items">("categories");
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
    const [selectedIndex, setSelectedIndex] = useState(0);

    const filteredItems = useMemo(() => {
        if (level === "categories") {
            return CATEGORIES.filter((c) =>
                c.name.toLowerCase().includes(query.toLowerCase())
            );
        } else {
            const categoryItems = ITEMS[selectedCategoryId!] || [];
            return categoryItems.filter((i) =>
                i.name.toLowerCase().includes(query.toLowerCase())
            );
        }
    }, [level, selectedCategoryId, query]);

    // Handle Keyboard Navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Only handle keys if the menu is active
            if (e.key === "ArrowDown") {
                e.preventDefault();
                setSelectedIndex((prev) => (prev + 1) % (filteredItems.length || 1));
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setSelectedIndex((prev) => (prev - 1 + (filteredItems.length || 1)) % (filteredItems.length || 1));
            } else if (e.key === "Enter") {
                e.preventDefault();
                if (filteredItems[selectedIndex]) {
                    handleSelect(filteredItems[selectedIndex]);
                }
            } else if (e.key === "Escape") {
                e.preventDefault();
                closeMenu();
            } else if (e.key === "Backspace" && query === "" && level === "items") {
                e.preventDefault();
                setLevel("categories");
                setSelectedIndex(0);
            }
        };

        window.addEventListener("keydown", handleKeyDown, true);
        return () => window.removeEventListener("keydown", handleKeyDown, true);
    }, [filteredItems, selectedIndex, level, query, closeMenu]);

    // Reset index on filtered changes
    useEffect(() => {
        setSelectedIndex(0);
    }, [filteredItems.length, level]);

    const handleSelect = (item: any) => {
        if (level === "categories") {
            setSelectedCategoryId(item.id);
            setLevel("items");
            setSelectedIndex(0);
        } else {
            // 1. Clear the trigger (@) and any typed query text
            // This MUST happen before insertion to ensure the cursor is at the right spot
            clearQuery();

            // 2. Insert the mention inline content
            // We use the editor directly. BlockNote handles the atomic insertion.
            editor.insertInlineContent([
                {
                    type: "mention",
                    props: {
                        name: item.name,
                        category: selectedCategoryId!,
                        value: item.path || item.id,
                    },
                },
                {
                    type: "text",
                    text: " ",
                    styles: {},
                }
            ]);

            // 3. Close the menu
            closeMenu();
        }
    };

    return (
        <Box
            p={4}
            style={{
                backgroundColor: "white",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                borderRadius: "8px",
                minWidth: "220px",
                border: "1px solid #e2e8f0",
                zIndex: 1000,
                userSelect: "none",
            }}
        >
            <Box px={10} py={8} style={{ display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid #f1f5f9", marginBottom: "4px" }}>
                {level === "items" && (
                    <ActionIcon
                        size="sm"
                        variant="subtle"
                        onClick={() => setLevel("categories")}
                        mr={4}
                    >
                        <ChevronLeft size={16} />
                    </ActionIcon>
                )}
                <Text size="xs" fw={700} c="blue.7" style={{ textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    {level === "categories" ? "SELECT CATEGORY" : `SELECT ${selectedCategoryId?.toUpperCase()}`}
                </Text>
            </Box>

            <Box py={4}>
                {filteredItems.length === 0 ? (
                    <Text size="sm" c="dimmed" p="xs" ta="center">No results...</Text>
                ) : (
                    filteredItems.map((item, idx) => (
                        <Box
                            key={item.id}
                            px={12}
                            py={8}
                            onClick={() => handleSelect(item)}
                            onMouseEnter={() => setSelectedIndex(idx)}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                borderRadius: "6px",
                                cursor: "pointer",
                                backgroundColor: idx === selectedIndex ? "#f1f5f9" : "transparent",
                                transition: "background-color 0.1s ease",
                            }}
                        >
                            <Box style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                <Text size="sm" style={{ display: "flex", alignItems: "center" }}>
                                    {(item as any).icon && <span style={{ fontSize: "1.1rem" }}>{(item as any).icon}</span>}
                                </Text>
                                <Text size="sm" fw={idx === selectedIndex ? 500 : 400} c={idx === selectedIndex ? "black" : "gray.8"}>
                                    {item.name}
                                </Text>
                            </Box>
                            {level === "categories" && <ChevronRight size={14} color="#cbd5e1" />}
                        </Box>
                    ))
                )}
            </Box>
        </Box>
    );
};
