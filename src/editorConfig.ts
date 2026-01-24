import Paragraph from '@yoopta/paragraph';
import Blockquote from '@yoopta/blockquote';
import Accordion from '@yoopta/accordion';
import Divider from '@yoopta/divider';
import Table from '@yoopta/table';
import Code from '@yoopta/code';
import Embed from '@yoopta/embed';
import Image from '@yoopta/image';
import Link from '@yoopta/link';
import File from '@yoopta/file';
import Callout from '@yoopta/callout';
import Video from '@yoopta/video';
import { BulletedList, NumberedList, TodoList } from '@yoopta/lists';
import { HeadingOne, HeadingTwo, HeadingThree } from '@yoopta/headings';
import ActionMenuList, { DefaultActionMenuRender } from '@yoopta/action-menu-list';
import Toolbar, { DefaultToolbarRender } from '@yoopta/toolbar';
import LinkTool, { DefaultLinkToolRender } from '@yoopta/link-tool';
import { Bold, Italic, CodeMark, Underline, Strike, Highlight } from '@yoopta/marks';

import SpacePlugin from './SpacePlugin';

export const PLUGINS = [
  SpacePlugin,
  Paragraph,
  Blockquote,
  Accordion,
  Divider,
  Table,
  Code,
  Embed,
  Image,
  Link,
  File,
  Callout,
  Video,
  BulletedList,
  NumberedList,
  TodoList,
  HeadingOne,
  HeadingTwo,
  HeadingThree,
] as any[];

export const TOOLS = {
  ActionMenu: {
    render: DefaultActionMenuRender,
    tool: ActionMenuList,
  },
  Toolbar: {
    render: DefaultToolbarRender,
    tool: Toolbar,
  },
  LinkTool: {
    render: DefaultLinkToolRender,
    tool: LinkTool,
  },
};

export const MARKS = [Bold, Italic, CodeMark, Underline, Strike, Highlight];
