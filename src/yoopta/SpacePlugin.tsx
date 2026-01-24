import { YooptaPlugin, generateId } from '@yoopta/editor';

const SpacePlugin = new YooptaPlugin({
    type: 'Space',
    elements: {
        space: {
            render: ({ attributes, children }) => (
                <div
                    {...attributes}
                    className="yoopta-space-gap"
                    style={{ height: '24px', margin: '0', userSelect: 'none', background: 'transparent' }}
                >
                    {children}
                </div>
            ),
        },
    },
    options: {
        display: {
            title: 'Space Gap',
            description: 'An empty vertical space.',
        },
    },
    parsers: {
        html: {
            deserialize: {
                nodeNames: ['DIV'],
                parse: (el) => {
                    if (el.getAttribute('data-type') === 'yoopta-spacer') {
                        return {
                            id: generateId(),
                            type: 'space',
                            children: [{ text: '' }],
                            props: { nodeType: 'block' }
                        };
                    }
                }
            },
            serialize: () => '<div data-type="yoopta-spacer"></div>'
        },
        markdown: {
            serialize: () => '\n',
            // No deserialize here, handled by HTML parser after markdown conversion
        }
    }
});

export default SpacePlugin;
