import { YooptaPlugin, generateId } from '@yoopta/editor';

const MentionPlugin = new YooptaPlugin({
    type: 'MentionPlugin',
    elements: {
        link: {
            render: ({ attributes, children, element }) => {
                const { url } = element.props || {};
                const isMention = url?.startsWith('mention:');

                if (isMention) {
                    const parts = url.split(':');
                    const category = parts[1];
                    return (
                        <span
                            {...attributes}
                            contentEditable={false}
                            className="mention-tag"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                backgroundColor: category === 'files' ? '#f59e0b' : '#6366f1',
                                color: 'white',
                                padding: '2px 8px',
                                borderRadius: '4px',
                                fontSize: '0.9em',
                                fontWeight: 600,
                                margin: '0 2px',
                                userSelect: 'none',
                                cursor: 'default',
                            }}
                        >
                            {children}
                        </span>
                    );
                }

                return (
                    <a {...attributes} href={url} rel="noopener noreferrer">
                        {children}
                    </a>
                );
            },
            props: {
                url: '',
                target: '_self',
                rel: 'noopener noreferrer',
                nodeType: 'inline',
            },
        },
    },
    options: {
        display: {
            title: 'Mention',
            description: 'Custom mentions and links',
        },
    },
    parsers: {
        html: {
            deserialize: {
                nodeNames: ['A'],
                parse: (el) => {
                    if (el.nodeName === 'A') {
                        const href = el.getAttribute('href') || '';
                        return {
                            id: generateId(),
                            type: 'link',
                            children: [{ text: el.textContent || '' }],
                            props: {
                                url: href,
                                target: el.getAttribute('target') || '_self',
                                rel: el.getAttribute('rel') || 'noopener noreferrer',
                                nodeType: 'inline',
                            }
                        };
                    }
                }
            },
            serialize: (element, content) => {
                const { url, target, rel } = element.props || {};
                return `<a href="${url}" target="${target}" rel="${rel}">${content}</a>`;
            }
        },
        // No custom markdown parser needed! 
        // Paragraph plugin will use serializeTextNodesIntoMarkdown which handles 'link' type.
    }
});

export default MentionPlugin;
