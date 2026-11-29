import { readerDisplayNameKey } from "@/data/reader-preferences";
import { readManagedPreviewProjects, readWriterDrafts } from "@/data/writer-drafts";

export const defaultReaderIdentity = {
  id: "reader",
  role: "ผู้อ่าน",
  name: "Art Artzy",
  avatar: "/images/profile-arn.webp",
};

export const writerIdentities = [
  { id: "rain", role: "ผู้เขียน", name: "เมฆาในสายฝน", avatar: "/images/writers/kuroi.webp", followers: 2846 },
  { id: "ink", role: "ผู้เขียน", name: "ปลายหมึก", avatar: "/images/writers/felixs.webp", followers: 917 },
];

export type PostingIdentity = typeof defaultReaderIdentity;
type StoredPenName = { id: string; name: string; avatar?: string; previousNames?: string[]; previousIds?: string[]; deleted?: boolean };
export type WriterIdentity = PostingIdentity & Pick<StoredPenName, "previousNames" | "previousIds"> & { followers?: number };
export const defaultPenNameAvatar = "/images/promo-discover-v2.webp";
export const readerAvatars = [defaultReaderIdentity.avatar, ...writerIdentities.map(({ avatar }) => avatar)];
export const maxPenNameLength = 60;

const identityKey = "arnspace-posting-identity";
const avatarKey = "arnspace-reader-avatar";
const penNamesKey = "arnspace-writer-pen-names";
const identityChanged = "arnspace-posting-identity-change";
let inMemoryIdentity: string | undefined;

function isUploadedProfilePhoto(value: unknown): value is string {
  return typeof value === "string" && /^data:image\/(?:webp|png|jpeg);base64,/.test(value);
}

export async function prepareProfilePhoto(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
    throw new Error("กรุณาเลือกไฟล์ JPG, PNG หรือ WebP ขนาดไม่เกิน 5 MB");
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new window.Image();
    image.src = url;
    await image.decode();
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = Math.min(side, 320);
    const context = canvas.getContext("2d");
    if (!context || !side) throw new Error("Image canvas unavailable");
    context.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.85);
  } catch {
    throw new Error("เปิดรูปนี้ไม่ได้ กรุณาเลือกไฟล์อื่น");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function penNameKey(name: string) {
  return name.trim().normalize("NFKC").toLocaleLowerCase("th");
}

export function readPenNamesSnapshot() {
  try {
    return window.localStorage.getItem(penNamesKey) ?? "[]";
  } catch {
    return "[]";
  }
}

function readStoredPenNames(snapshot: string = readPenNamesSnapshot()) {
  let saved: unknown;
  try {
    saved = JSON.parse(snapshot);
  } catch {
    saved = [];
  }
  const stored = new Map<string, StoredPenName>();
  if (Array.isArray(saved)) {
    for (const value of saved) {
      const entry = typeof value === "string" ? { id: `pen:${value.trim()}`, name: value.trim() } : value;
      if (typeof entry?.id !== "string" || typeof entry.name !== "string" || !entry.name.trim() || stored.has(entry.id)) continue;
      const previousNames = Array.isArray(entry.previousNames) ? entry.previousNames.filter((name: unknown): name is string => typeof name === "string") : undefined;
      const previousIds = Array.isArray(entry.previousIds) ? entry.previousIds.filter((id: unknown): id is string => typeof id === "string") : undefined;
      const avatar = isUploadedProfilePhoto(entry.avatar) ? entry.avatar : undefined;
      stored.set(entry.id, { id: entry.id, name: entry.name.trim(), previousNames, previousIds, avatar, deleted: entry.deleted === true });
    }
  }
  return stored;
}

export function getWriterIdentities(snapshot: string = readPenNamesSnapshot()): WriterIdentity[] {
  const stored = readStoredPenNames(snapshot);
  const available: WriterIdentity[] = writerIdentities.flatMap((identity) => {
    const entry = stored.get(identity.id);
    return entry?.deleted ? [] : [{ ...identity, ...entry, avatar: entry?.avatar ?? identity.avatar }];
  });
  const known = new Set(available.map(({ name }) => penNameKey(name)));
  for (const entry of stored.values()) {
    const key = penNameKey(entry.name);
    if (!entry.deleted && entry.id.startsWith("pen:") && !known.has(key)) {
      known.add(key);
      available.push({
        ...entry,
        role: "ผู้เขียน",
        avatar: entry.avatar ?? defaultPenNameAvatar,
      });
    }
  }
  return available;
}

function writePenNames(identities: StoredPenName[], removed?: StoredPenName) {
  const deleted = [...readStoredPenNames().values()].filter(entry => entry.deleted);
  if (removed) deleted.push({ id: removed.id, name: removed.name, deleted: true });
  const changes = identities.flatMap(({ id, name, previousNames, previousIds, avatar }) => {
    const defaultIdentity = writerIdentities.find(identity => identity.id === id);
    const customAvatar = avatar?.startsWith("data:") ? avatar : undefined;
    if (defaultIdentity?.name === name && !customAvatar && !previousNames?.length && !previousIds?.length) return [];
    return [{ id, name, previousNames, previousIds, avatar: customAvatar }];
  });
  window.localStorage.setItem(penNamesKey, JSON.stringify([...changes, ...deleted]));
  window.dispatchEvent(new Event(identityChanged));
}

export function saveWriterPenName(value: string, avatar?: string) {
  const name = value.trim().slice(0, maxPenNameLength);
  if (!name) throw new Error("Pen name is required");
  const existing = getWriterIdentities();
  const duplicate = existing.find((identity) => penNameKey(identity.name) === penNameKey(name));
  if (duplicate) return { name: duplicate.name, created: false };

  const ids = readStoredPenNames();
  let id = `pen:${name}`;
  for (let suffix = 2; ids.has(id); suffix++) id = `pen:${name}:${suffix}`;
  writePenNames([...existing, { id, name, avatar }]);
  return { name, created: true };
}

export function updateWriterPenName(id: string, value: string, avatar: string) {
  const name = value.trim().slice(0, maxPenNameLength);
  const existing = getWriterIdentities();
  const current = existing.find((identity) => identity.id === id);
  if (!name || !current) throw new Error("Pen name is required");
  const key = penNameKey(name);
  if (existing.some((identity) => identity.id !== id && penNameKey(identity.name) === key)) return false;
  if (name === current.name && avatar === current.avatar) return true;

  // A draft saved before writer IDs were stored may still use the original name.
  const currentKey = penNameKey(current.name);
  const claimed = name === current.name || existing.some(({ previousNames }) => previousNames?.some((previous) => penNameKey(previous) === currentKey));
  const previousNames = claimed ? current.previousNames : [...(current.previousNames ?? []), current.name];
  writePenNames(existing.map((identity) => identity.id === id ? { ...identity, name, avatar, previousNames } : identity));
  return true;
}

export function findDraftWriter({ penName, penNameId }: { penName?: string; penNameId?: string }, writers: readonly WriterIdentity[]) {
  if (penNameId) return writers.find(({ id }) => id === penNameId)
    ?? writers.find(({ previousIds }) => previousIds?.includes(penNameId));
  if (!penName || typeof penName !== "string") return undefined;
  const key = penNameKey(penName);
  return writers.find(({ previousNames }) => previousNames?.some((name) => penNameKey(name) === key))
    ?? writers.find(({ name }) => penNameKey(name) === key);
}

export function deleteWriterPenName(id: string, replacementId?: string) {
  const writers = getWriterIdentities();
  const current = writers.find(writer => writer.id === id);
  if (!current) throw new Error("Pen name no longer exists");
  const remaining = writers.filter(writer => writer.id !== id);
  const replacement = remaining.find(writer => writer.id === replacementId);
  const hasWorks = readManagedPreviewProjects().some(project => findDraftWriter(project, writers)?.id === id)
    || readWriterDrafts().some(draft => findDraftWriter(draft, writers)?.id === id);
  if ((hasWorks || replacementId) && !replacement) return false;

  // Store ownership changes with the deletion so saved drafts and sample works resolve together.
  const previousNames = [current.name, ...(current.previousNames ?? [])]
    .filter(name => findDraftWriter({ penName: name }, writers)?.id === id);
  writePenNames(remaining.map(writer => writer.id === replacement?.id ? {
    ...writer,
    previousIds: [...new Set([...(writer.previousIds ?? []), id, ...(current.previousIds ?? [])])],
    previousNames: [...new Set([...(writer.previousNames ?? []), ...previousNames])],
  } : writer), current);
  return true;
}

function isPostingIdentity(id: string | null): id is string {
  return id === defaultReaderIdentity.id || (id !== null && getWriterIdentities().some((identity) => identity.id === id));
}

export function readPostingIdentityId() {
  try {
    const id = inMemoryIdentity ?? window.localStorage.getItem(identityKey);
    if (id) return findDraftWriter({ penNameId: id }, getWriterIdentities())?.id ?? defaultReaderIdentity.id;
  } catch {
    // Use the reader identity if local storage is unavailable.
  }
  return defaultReaderIdentity.id;
}

export function setPostingIdentityId(id: string) {
  if (!isPostingIdentity(id)) return;
  try {
    window.localStorage.setItem(identityKey, id);
    inMemoryIdentity = undefined;
  } catch {
    inMemoryIdentity = id;
  }
  window.dispatchEvent(new Event(identityChanged));
}

export function readReaderAvatar() {
  try {
    const avatar = window.localStorage.getItem(avatarKey);
    return isUploadedProfilePhoto(avatar) ? avatar : readerAvatars.find((candidate) => candidate === avatar) ?? defaultReaderIdentity.avatar;
  } catch {
    return defaultReaderIdentity.avatar;
  }
}

export function saveReaderIdentityDetails({ name, avatar }: Pick<PostingIdentity, "name" | "avatar">) {
  const storage = window.localStorage;
  const previousName = storage.getItem(readerDisplayNameKey);
  storage.setItem(readerDisplayNameKey, name);
  try {
    storage.setItem(avatarKey, avatar);
  } catch (error) {
    if (previousName === null) storage.removeItem(readerDisplayNameKey);
    else storage.setItem(readerDisplayNameKey, previousName);
    throw error;
  }
  window.dispatchEvent(new Event(identityChanged));
}

export function subscribePostingIdentity(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === identityKey || event.key === avatarKey || event.key === readerDisplayNameKey || event.key === penNamesKey) onChange();
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(identityChanged, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(identityChanged, onChange);
  };
}

