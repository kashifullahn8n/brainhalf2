import React, { useCallback, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import YouTube from '@tiptap/extension-youtube';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';
import TextAlign from '@tiptap/extension-text-align';
import { 
  Bold, Italic, List, ListOrdered, Link as LinkIcon, 
  Image as ImageIcon, Youtube, Heading1, Heading2, 
  Quote, Undo, Redo, Underline as UnderlineIcon,
  Code, Strikethrough, AlignLeft, AlignCenter, AlignRight,
  Facebook, Upload, Loader2, Maximize, Minus, Plus
} from 'lucide-react';
import { blogService } from '../../services/blogService';
import { toast } from 'react-hot-toast';

interface TipTapEditorProps {
  content: string;
  onChange: (content: string) => void;
}

const MenuButton = ({ onClick, isActive, disabled, children, title }: any) => (
  <button
    type="button"
    onMouseDown={(e) => e.preventDefault()}
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={`p-2.5 rounded-xl transition-all duration-200 border-2 ${
      isActive ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/20 scale-105' : 'bg-white text-slate-600 border-slate-100 hover:border-emerald-500/30 hover:bg-emerald-50'
    }`}
  >
    {children}
  </button>
);

export const TipTapEditor: React.FC<TipTapEditorProps> = ({ content, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
          heading: { levels: [1, 2, 3] }
      }),
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      CharacterCount,
      Link.configure({ openOnClick: false }),
      Image.configure({ inline: true, allowBase64: true, HTMLAttributes: { class: 'rounded-2xl shadow-xl my-8 max-w-[80%] mx-auto block hover:scale-[1.02] transition-transform duration-500' } }),
      YouTube.configure({ width: 840, height: 480, HTMLAttributes: { class: 'rounded-2xl shadow-xl my-8 bg-black aspect-video max-w-[90%] mx-auto block' } }),
      Placeholder.configure({ placeholder: 'Start writing your story...' }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
        attributes: {
            class: 'prose prose-slate prose-xl max-w-none focus:outline-none min-h-[500px] bg-white rounded-[2.5rem] p-10 border-2 border-slate-100 shadow-sm'
        }
    }
  });

  const addLink = useCallback(() => {
    const url = window.prompt('URL');
    if (url) editor?.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }, [editor]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editor) return;

    const loadingToast = toast.loading("Optimizing image...");
    try {
        const res = await blogService.uploadMedia(file);
        editor.chain().focus().setImage({ src: res.data.url }).run();
        toast.dismiss(loadingToast);
        toast.success("Image added!");
    } catch (error) {
        toast.dismiss(loadingToast);
        toast.error("Upload failed");
    }
  };

  const addYoutubeVideo = useCallback(() => {
    const url = window.prompt('YouTube or Facebook Video URL');
    if (url) {
        if (url.includes('facebook') || url.includes('fb.watch')) {
            // Simple approach: add as a link if extension not ready, or use iframe
             editor?.chain().focus().insertContent(`<iframe src="https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}" width="840" height="480" style="border:none;overflow:hidden" scrolling="no" frameborder="0" allowfullscreen="true" class="rounded-2xl shadow-xl my-8 w-full max-w-[90%] mx-auto block aspect-video"></iframe>`).run();
        } else {
            editor?.commands.setYoutubeVideo({ src: url });
        }
    }
  }, [editor]);

  if (!editor) return null;

  return (
    <div className="space-y-6">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        className="hidden" 
        accept="image/*" 
      />

      <div className="sticky top-24 z-40 flex flex-wrap gap-2 p-3 bg-white/80 backdrop-blur-xl border-2 border-slate-100 rounded-[2rem] shadow-xl shadow-slate-200/50">
        <MenuButton onClick={() => editor.chain().focus().toggleBold().run()} isActive={editor.isActive('bold')} title="Bold"><Bold size={18} /></MenuButton>
        <MenuButton onClick={() => editor.chain().focus().toggleItalic().run()} isActive={editor.isActive('italic')} title="Italic"><Italic size={18} /></MenuButton>
        <MenuButton onClick={() => editor.chain().focus().toggleUnderline().run()} isActive={editor.isActive('underline')} title="Underline"><UnderlineIcon size={18} /></MenuButton>
        <MenuButton onClick={() => editor.chain().focus().toggleStrike().run()} isActive={editor.isActive('strike')} title="Strikethrough"><Strikethrough size={18} /></MenuButton>
        
        <div className="w-0.5 h-8 bg-slate-100 mx-1 self-center rounded-full" />
        
        <MenuButton onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} isActive={editor.isActive('heading', { level: 1 })} title="Heading 1"><Heading1 size={18} /></MenuButton>
        <MenuButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} isActive={editor.isActive('heading', { level: 2 })} title="Heading 2"><Heading2 size={18} /></MenuButton>
        
        <div className="w-0.5 h-8 bg-slate-100 mx-1 self-center rounded-full" />

        <MenuButton onClick={() => editor.chain().focus().setTextAlign('left').run()} isActive={editor.isActive({ textAlign: 'left' })} title="Left"><AlignLeft size={18} /></MenuButton>
        <MenuButton onClick={() => editor.chain().focus().setTextAlign('center').run()} isActive={editor.isActive({ textAlign: 'center' })} title="Center"><AlignCenter size={18} /></MenuButton>
        <MenuButton onClick={() => editor.chain().focus().setTextAlign('right').run()} isActive={editor.isActive({ textAlign: 'right' })} title="Right"><AlignRight size={18} /></MenuButton>
        
        <div className="w-0.5 h-8 bg-slate-100 mx-1 self-center rounded-full" />

        <MenuButton onClick={() => editor.chain().focus().toggleBulletList().run()} isActive={editor.isActive('bulletList')} title="Bullet List"><List size={18} /></MenuButton>
        <MenuButton onClick={() => editor.chain().focus().toggleOrderedList().run()} isActive={editor.isActive('orderedList')} title="Ordered List"><ListOrdered size={18} /></MenuButton>
        <MenuButton onClick={() => editor.chain().focus().toggleBlockquote().run()} isActive={editor.isActive('blockquote')} title="Quote"><Quote size={18} /></MenuButton>
        
        <div className="w-0.5 h-8 bg-slate-100 mx-1 self-center rounded-full" />

        <MenuButton onClick={addLink} isActive={editor.isActive('link')} title="Add Link"><LinkIcon size={18} /></MenuButton>
        <MenuButton onClick={() => fileInputRef.current?.click()} title="Upload Image"><Upload size={18} /></MenuButton>
        <MenuButton onClick={addYoutubeVideo} title="YouTube / Facebook Video"><Youtube size={18} /></MenuButton>
        
        <div className="w-0.5 h-8 bg-slate-100 mx-1 self-center rounded-full" />

        <MenuButton onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} title="Undo"><Undo size={18} /></MenuButton>
        <MenuButton onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} title="Redo"><Redo size={18} /></MenuButton>
      </div>

      <EditorContent editor={editor} />
      
      {/* ── Editor Stats ── */}
      <div className="flex justify-end gap-6 px-10 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
          <div>{editor.storage.characterCount.words()} WORDS</div>
          <div>{editor.storage.characterCount.characters()} CHARS</div>
      </div>
    </div>
  );
};
