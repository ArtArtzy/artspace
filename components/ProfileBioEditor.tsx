"use client";

import type { ReaderBio } from "@/data/reader-preferences";
import RichTextEditor, { RichTextContent } from "./RichTextEditor";

export function ProfileBioContent({ bio }: { bio: ReaderBio }) {
  return <RichTextContent value={bio} />;
}

export default RichTextEditor;
