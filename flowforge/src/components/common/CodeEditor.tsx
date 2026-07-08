import { useEffect, useRef } from "react";
import { EditorState } from "@codemirror/state";
import { EditorView, lineNumbers, keymap } from "@codemirror/view";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";
import { defaultKeymap } from "@codemirror/commands";

interface Props {
  value: string;
  readOnly?: boolean;
  onChange?: (v: string) => void;
}

/** CodeMirror 6 轻量封装 */
export default function CodeEditor({ value, readOnly = false, onChange }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);

  // 初始化
  useEffect(() => {
    if (!host.current) return;
    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        javascript(),
        oneDark,
        keymap.of(defaultKeymap),
        EditorView.editable.of(!readOnly),
        EditorView.theme({
          "&": { backgroundColor: "transparent", color: "var(--text-primary)" },
          ".cm-content": { caretColor: "var(--accent)" },
          ".cm-activeLine": { backgroundColor: "rgba(255,255,255,0.03)" },
          ".cm-activeLineGutter": { backgroundColor: "transparent" },
        }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged && onChange) onChange(u.state.doc.toString());
        }),
      ],
    });
    view.current = new EditorView({ state, parent: host.current });
    return () => {
      view.current?.destroy();
      view.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 外部 value 变化时同步（避免光标抖动：仅当内容不同时更新）
  useEffect(() => {
    const v = view.current;
    if (!v) return;
    const current = v.state.doc.toString();
    if (current !== value) {
      v.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  return <div ref={host} className="h-full w-full overflow-auto" />;
}
