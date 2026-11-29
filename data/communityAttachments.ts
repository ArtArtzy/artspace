export const communityImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const maxCommunityImageBytes = 1024 * 1024;

export function isCommunityImageData(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const separator = value.indexOf(",");
  const encodedLength = value.length - separator - 1;
  if (separator < 0 || encodedLength === 0 || encodedLength > 4 * Math.ceil(maxCommunityImageBytes / 3)) return false;
  return communityImageTypes.some((type) => value.slice(0, separator) === `data:${type};base64`);
}

export function readCommunityImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => isCommunityImageData(reader.result) ? resolve(reader.result) : reject(new Error("Invalid image attachment"));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
