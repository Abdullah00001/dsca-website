/**
 * @fileoverview Client-only MDXEditor instance with DSCA blog plugins.
 * @module features/blog/components/initialized-mdx-editor
 */

"use client";

import type { ForwardedRef } from "react";
import {
  BlockTypeSelect,
  BoldItalicUnderlineToggles,
  CreateLink,
  DiffSourceToggleWrapper,
  InsertImage,
  ListsToggle,
  MDXEditor,
  Separator,
  UndoRedo,
  codeBlockPlugin,
  diffSourcePlugin,
  headingsPlugin,
  imagePlugin,
  linkDialogPlugin,
  linkPlugin,
  listsPlugin,
  markdownShortcutPlugin,
  quotePlugin,
  thematicBreakPlugin,
  toolbarPlugin,
  type MDXEditorMethods,
  type MDXEditorProps,
} from "@mdxeditor/editor";
import "@mdxeditor/editor/style.css";

async function uploadInlineImage(file: File): Promise<string> {
  const payload = new FormData();
  payload.set("kind", "inline");
  payload.set("file", file);
  const response = await fetch("/api/admin/blog/media", {
    method: "POST",
    body: payload,
  });
  const data = (await response.json()) as {
    ok?: boolean;
    url?: string;
    error?: string;
  };
  if (!response.ok || !data.url) {
    throw new Error(data.error || "Could not upload image.");
  }
  return data.url;
}

export type InitializedMdxEditorProps = {
  editorRef: ForwardedRef<MDXEditorMethods> | null;
} & MDXEditorProps;

/**
 * Pre-wired MDXEditor (must only load on the client via dynamic import).
 */
export default function InitializedMdxEditor({
  editorRef,
  ...props
}: InitializedMdxEditorProps) {
  return (
    <MDXEditor
      ref={editorRef}
      contentEditableClassName="dsca-mdx-content"
      plugins={[
        // Register headings before toolbar so BlockTypeSelect sees levels (incl. H1).
        headingsPlugin({ allowedHeadingLevels: [1, 2, 3, 4] }),
        quotePlugin(),
        listsPlugin(),
        thematicBreakPlugin(),
        linkPlugin(),
        linkDialogPlugin(),
        imagePlugin({
          imageUploadHandler: uploadInlineImage,
          disableImageResize: true,
        }),
        codeBlockPlugin({ defaultCodeBlockLanguage: "txt" }),
        markdownShortcutPlugin(),
        diffSourcePlugin({ viewMode: "rich-text", diffMarkdown: "" }),
        toolbarPlugin({
          toolbarClassName: "dsca-mdx-toolbar",
          toolbarContents: () => (
            <>
              <DiffSourceToggleWrapper options={["rich-text", "source"]}>
                <UndoRedo />
                <Separator />
                <BoldItalicUnderlineToggles options={["Bold", "Italic"]} />
                <Separator />
                <BlockTypeSelect />
                <Separator />
                <ListsToggle />
                <Separator />
                <CreateLink />
                <InsertImage />
              </DiffSourceToggleWrapper>
            </>
          ),
        }),
      ]}
      {...props}
    />
  );
}
