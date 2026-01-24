import React, { useMemo, useEffect } from "react";
import { useBlockNoteEditor, useExtensionState, useExtension, GenericPopover, type FloatingUIOptions } from "@blocknote/react";
import { SuggestionMenu as SuggestionMenuExtension } from "@blocknote/core/extensions";
import { offset, autoPlacement, shift, size } from "@floating-ui/react";
import { MentionSuggestionMenu } from "./MentionSuggestionMenu";

type MentionSuggestionMenuControllerProps = {
    triggerCharacter: string;
};

export const MentionSuggestionMenuController: React.FC<MentionSuggestionMenuControllerProps> = ({
    triggerCharacter,
}) => {
    const editor = useBlockNoteEditor();
    const extension = useExtension(SuggestionMenuExtension);

    // Update trigger character in the core extension
    useEffect(() => {
        extension.addTriggerCharacter(triggerCharacter);
    }, [extension, triggerCharacter]);

    // Use the selector pattern for a stable and accurate reference position
    const reference = useExtensionState(SuggestionMenuExtension, {
        selector: (state) => ({
            element: editor?.domElement?.firstChild || undefined,
            getBoundingClientRect: () => state?.referencePos || new DOMRect(),
        }),
    });

    const state = useExtensionState(SuggestionMenuExtension);

    const floatingUIOptions = useMemo<FloatingUIOptions>(() => ({
        useFloatingOptions: {
            open: state?.show && state?.triggerCharacter === triggerCharacter,
            onOpenChange: (open) => {
                if (!open) extension.closeMenu();
            },
            placement: "bottom-start",
            middleware: [
                offset(10),
                autoPlacement({
                    allowedPlacements: ["bottom-start", "top-start"],
                    padding: 10,
                }),
                shift(),
                size({
                    apply({ elements, availableHeight }) {
                        elements.floating.style.maxHeight = `${Math.max(0, availableHeight)}px`;
                    },
                    padding: 10,
                }),
            ],
        },
        elementProps: {
            onMouseDownCapture: (event: React.MouseEvent) => event.preventDefault(),
            style: {
                zIndex: 1000,
            },
        },
    }), [state?.show, state?.triggerCharacter, triggerCharacter, extension]);

    if (!state || !state.show || state.triggerCharacter !== triggerCharacter) {
        return null;
    }

    return (
        <GenericPopover reference={reference} {...floatingUIOptions}>
            <MentionSuggestionMenu
                editor={editor}
                query={state.query}
                closeMenu={() => extension.closeMenu()}
                clearQuery={() => extension.clearQuery()}
            />
        </GenericPopover>
    );
};
