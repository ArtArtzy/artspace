import { isCommunityImageData } from "@/data/communityAttachments";

const sampleAvatars = [
  "/images/writers/akistudio.webp",
  "/images/writers/cloudletter.webp",
  "/images/writers/felixs.webp",
  "/images/writers/kuroi.webp",
  "/images/writers/lunarblack.webp",
  "/images/writers/mirae.webp",
  "/images/writers/moonlit.webp",
  "/images/writers/purplemoon.webp",
  "/images/writers/rainymew.webp",
  "/images/writers/sorayoru.webp",
  "/images/writers/sunpanel.webp",
  "/images/writers/velvetnote.webp",
];

export function getCommentAvatar(author: string, avatar?: string) {
  if (avatar && (/^\/images\/(?:[\w-]+\/)*[\w.-]+\.(?:webp|png|jpe?g)$/i.test(avatar) || isCommunityImageData(avatar))) {
    return avatar;
  }

  // A sample author keeps the same image across views and reloads.
  let hash = 0;
  for (const character of author.normalize("NFC")) {
    hash = (Math.imul(hash, 31) + (character.codePointAt(0) ?? 0)) >>> 0;
  }
  return sampleAvatars[hash % sampleAvatars.length];
}
