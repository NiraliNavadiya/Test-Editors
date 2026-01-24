# Yoopta Mention & Spacing Implementation Guide

This document explains how we implemented **Pill-style Mentions** and **Exact Spacing Preservation** in the Yoopta Editor using a standard, stable approach.

---

## 1. Pill-Style Mentions (The "Secret Protocol" Strategy)

Instead of building a complex custom plugin, we leverage the built-in **Link Plugin** but use a custom URL protocol to identify mentions.

### How it works:
1.  **Selection:** When a user selects a mention (e.g., "App.tsx"), we insert a link with a special URL format: `mention:[category]:[id]`.
2.  **Storage:** Yoopta stores this as a standard link object.
3.  **Markdown:** Because it's a standard link, it exports perfectly as `[App.tsx](mention:files:f1)`.
4.  **Reversion:** When importing markdown, Yoopta recreates the link object. Our CSS then detects the `mention:` prefix and styles it as a pill.

### The Code (Insertion)
```typescript
LinkCommands.insertLink(editor, {
  slate,
  props: { 
    url: 'mention:files:f1', // The "Secret Protocol"
    title: 'App.tsx' 
  }
});
```

### The Styling (Visual Transformation)
```css
/* Targets any link using our custom mention protocol */
.yoopta-editor a[href^="mention:"] {
  background: #f97316 !important;   /* Orange Pill */
  color: white !important;          /* Text color */
  border-radius: 100px !important;  /* Rounded shape */
  padding: 2px 10px !important;    /* Pill padding */
  text-decoration: none !important; /* No underline */
  font-weight: bold !important;
  display: inline-block !important;
}
```

---

## 2. Exact Spacing Preservation

Markdown parsers often collapse multiple empty lines into one. We solve this by pre-processing the markdown text before it reaches the editor.

### How it works:
We look at the markdown line-by-line. Every time we find a "truly empty" line, we replace it with `&nbsp;` (a non-breaking space). We then join all lines with double newlines (`\n\n`) to force Yoopta to create independent blocks.

### The Code (Pre-processor)
```typescript
const handleConversion = (markdownText: string) => {
  const processed = markdownText
    .split('\n')
    // 1. If line is empty, put a space. This forces a block to exist.
    .map(line => (line.trim() === '' ? '&nbsp;' : line))
    // 2. Join with double newlines to ensure block isolation.
    .join('\n\n');

  const deserialized = markdown.deserialize(editor, processed);
  editor.setEditorValue(deserialized);
};
```

---

## 3. Benefits of this approach
*   **Zero Data Loss:** Since it uses standard Markdown link syntax, tags are never "lost" during export/import.
*   **No Conflicts:** It doesn't interfere with other Yoopta plugins.
*   **Performance:** CSS-based styling is much faster than custom React renderers for every mention node.
*   **Standard GFM:** Your markdown remains valid Github Flavored Markdown.
