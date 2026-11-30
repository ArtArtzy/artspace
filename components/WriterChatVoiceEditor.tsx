"use client";

import { useEffect, useRef, useState } from "react";
import { faMicrophone, faStop } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { getChatVoiceSource, writerChatVoiceByteLimit, writerChatVoiceTypes } from "@/data/writer-chat";

const button = "ds-button-secondary min-h-11 gap-ds-2 px-ds-3 text-ds-body-sm disabled:opacity-50";
const maxRecordSeconds = 30;
const allowedTypes = Object.values(writerChatVoiceTypes);
const acceptedFiles = ".webm,.ogg,.opus,.mp3,.m4a,.mp4,.wav,.aac";
type Capture = { recorder: MediaRecorder; stream: MediaStream; timeout?: number };

function releaseCapture(capture: Capture) {
  window.clearTimeout(capture.timeout);
  capture.recorder.onstop = null;
  capture.recorder.onerror = null;
  capture.recorder.ondataavailable = null;
  if (capture.recorder.state !== "inactive") capture.recorder.stop();
  capture.stream.getTracks().forEach((track) => track.stop());
}

function readAudio(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const source = getChatVoiceSource(reader.result);
      if (source) resolve(source);
      else reject(new Error("Unsupported audio"));
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export default function WriterChatVoiceEditor({ id, src, onChange, onBusyChange }: {
  id: string;
  src: string;
  onChange: (src: string) => void;
  onBusyChange: (busy: boolean) => void;
}) {
  const capture = useRef<Capture | null>(null);
  const mounted = useRef(false);
  const [phase, setPhase] = useState<"idle" | "requesting" | "recording" | "loading">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (capture.current) releaseCapture(capture.current);
    };
  }, []);

  function finish(message = "") {
    if (!mounted.current) return;
    setError(message);
    setPhase("idle");
    onBusyChange(false);
  }

  async function loadAudio(audio: Blob) {
    if (!audio.size || audio.size > writerChatVoiceByteLimit) {
      finish(audio.size ? "ไฟล์เสียงเกิน 512 KB กรุณาใช้คลิปที่สั้นลง" : "เสียงที่ได้ว่างเปล่า กรุณาลองใหม่");
      return;
    }
    setPhase("loading");
    try {
      const source = await readAudio(audio);
      if (mounted.current) onChange(source);
      finish();
    } catch {
      finish("เปิดไฟล์เสียงนี้ไม่ได้ กรุณาเลือกไฟล์อื่น");
    }
  }

  async function startRecording() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("เบราว์เซอร์นี้เปิดไมโครโฟนไม่ได้ คุณยังเลือกไฟล์เสียงได้");
      return;
    }
    setError("");
    setPhase("requesting");
    onBusyChange(true);
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1 } });
      if (!mounted.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const mimeType = ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/mp4"].find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 64000 });
      const session: Capture = { recorder, stream };
      const chunks: Blob[] = [];
      capture.current = session;
      recorder.ondataavailable = ({ data }) => { if (data.size) chunks.push(data); };
      recorder.onstop = () => {
        const type = (recorder.mimeType || chunks[0]?.type || "").split(";")[0].toLowerCase();
        releaseCapture(session);
        capture.current = null;
        void loadAudio(new Blob(chunks, { type }));
      };
      recorder.onerror = () => {
        releaseCapture(session);
        capture.current = null;
        finish("บันทึกเสียงไม่สำเร็จ กรุณาลองใหม่หรือเลือกไฟล์เสียง");
      };
      recorder.start();
      session.timeout = window.setTimeout(() => {
        if (recorder.state === "recording") recorder.stop();
      }, maxRecordSeconds * 1000);
      setPhase("recording");
    } catch {
      if (capture.current) releaseCapture(capture.current);
      else stream?.getTracks().forEach((track) => track.stop());
      capture.current = null;
      finish("เปิดไมโครโฟนไม่ได้ กรุณาตรวจสิทธิ์หรือเลือกไฟล์เสียง");
    }
  }

  function chooseAudio(file: File) {
    const extension = file.name.split(".").pop()?.toLowerCase() as keyof typeof writerChatVoiceTypes | undefined;
    const detected = file.type.toLowerCase().split(";")[0];
    const type = allowedTypes.some((candidate) => candidate === detected) ? detected
      : extension && Object.hasOwn(writerChatVoiceTypes, extension) ? writerChatVoiceTypes[extension] : undefined;
    if (!type) {
      setError("กรุณาเลือกไฟล์เสียง MP3, M4A, WAV, WebM, Ogg หรือ AAC");
      return;
    }
    setError("");
    onBusyChange(true);
    void loadAudio(new Blob([file], { type }));
  }

  return (
    <div className="grid min-w-0 gap-ds-2">
      {src && <audio controls preload="metadata" src={src} aria-label="ฟังข้อความเสียง" className="block w-full min-w-0" />}
      <div className="flex flex-wrap gap-ds-2">
        {phase === "recording" ? (
          <button type="button" className={button} onClick={() => {
            const recorder = capture.current?.recorder;
            if (recorder?.state === "recording") {
              setPhase("loading");
              recorder.stop();
            }
          }}><FontAwesomeIcon icon={faStop} aria-hidden="true" />หยุดอัดเสียง</button>
        ) : (
          <button type="button" className={button} disabled={phase !== "idle"} onClick={() => void startRecording()}><FontAwesomeIcon icon={faMicrophone} aria-hidden="true" />อัดเสียง</button>
        )}
      </div>
      <p className="text-ds-meta text-arn-muted">อัดได้ {maxRecordSeconds} วินาที หรือเลือกไฟล์เสียงไม่เกิน 512 KB</p>
      {phase !== "idle" && <p role="status" className="text-ds-body-sm text-arn-muted">{phase === "recording" ? "กำลังอัดเสียง…" : phase === "requesting" ? "กำลังขอใช้ไมโครโฟน…" : "กำลังเตรียมเสียง…"}</p>}
      <label htmlFor={id} className="text-ds-body-sm">{src ? "เปลี่ยนไฟล์เสียง" : "เลือกไฟล์เสียง"}</label>
      <input id={id} type="file" accept={acceptedFiles} disabled={phase !== "idle"} className="ds-input min-h-11 w-full min-w-0 px-ds-3 py-ds-2 text-ds-body" onChange={(event) => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (file) chooseAudio(file);
      }} />
      {error && <p role="alert" className="text-ds-body-sm text-[var(--arn-status-danger)]">{error}</p>}
    </div>
  );
}
