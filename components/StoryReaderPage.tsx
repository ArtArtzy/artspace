"use client";

import Image from "next/image";
import Link from "next/link";
import { faFaceSadTear, faFlag, faHeart, faShareNodes, faStar } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ContentReportDialog } from "@/components/ContentReportButton";
import type { ReadModeId } from "@/components/ReadSubMenu";
import type { NovelDetails } from "@/data/novelDetails";
import { recordStoryOpen } from "@/data/readingHistory";
import { defaultWriterChatTheme } from "@/data/writer-chat";
import StoryChatPlayback from "./StoryChatPlayback";
import StoryProseBlocks from "./StoryProseBlocks";
import StoryDiscussions from "./StoryDiscussions";
import styles from "./StoryReaderPage.module.css";

type Chapter = NovelDetails["episodes"][number];
type ReaderPreferences = { size: number; lineHeight: number; theme: "night" | "paper"; width: "narrow" | "wide" };

const defaultReaderPreferences: ReaderPreferences = { size: 19, lineHeight: 2.15, theme: "night", width: "narrow" };
const readerLineHeight = { min: 1.6, max: 2.8, step: 0.05 };
const chapterReactions = [
  { id: "like", label: "ถูกใจ", icon: faHeart, count: 1200 },
  { id: "great", label: "สุดยอด", icon: faStar, count: 892 + 436 },
  { id: "sad", label: "เศร้า", icon: faFaceSadTear, count: 128 },
] as const;
const reactionCount = new Intl.NumberFormat("th-TH");

const skyChapter = [
  "เสียงระฆังจากหอคอยทิศตะวันออกดังขึ้นสามครั้งในยามที่เมืองทั้งเมืองควรหลับใหล เรนเงยหน้าจากแผนที่เก่าใต้แสงตะเกียง เปลวไฟสั่นวูบทั้งที่หน้าต่างปิดสนิท แล้วเข็มทิศทองเหลืองบนโต๊ะก็หมุนกลับทิศอย่างช้า ๆ ราวกับกำลังฟังเสียงบางอย่างจากใต้พื้นดิน",
  "ลูนาวางถ้วยชาลงข้างมือเขา “มันเริ่มอีกแล้วใช่ไหม” เธอถาม ดวงตาสะท้อนแสงดาวจากหน้าต่างสูง เรนพยักหน้า เขาไม่ได้บอกเธอว่าตั้งแต่คืนก่อน เขาฝันถึงสะพานหินที่ทอดไปกลางท้องฟ้า และมีใครคนหนึ่งยืนรออยู่ปลายทางพร้อมเรียกชื่อที่เขาจำไม่ได้",
  "บนแผนที่มีรอยหมึกจาง ๆ ปรากฏขึ้นตรงหุบเขานอกกำแพงเมือง เป็นเส้นทางที่ไม่เคยอยู่ตรงนั้นมาก่อน มันลากผ่านป่าสน ข้ามแม่น้ำที่แห้งไปเมื่อหลายร้อยปีก่อน แล้วสิ้นสุดตรงเครื่องหมายรูปดาวซึ่งถูกขูดทับซ้ำหลายครั้ง เรนเอานิ้วแตะขอบกระดาษ ความเย็นแล่นขึ้นมาตามปลายนิ้วจนเขาต้องชักมือกลับ",
  "“ถ้าแผนที่กำลังชี้ทาง มันก็ต้องการให้เราไปถึงที่ไหนสักแห่ง” ลูนาพูด เธอเปิดสมุดบันทึกเล่มเล็กที่พกติดตัวมาตลอด ตั้งแต่ทั้งคู่เริ่มตามหาต้นกำเนิดของเศษดาว “แต่ก่อนออกเดินทาง เราต้องรู้ก่อนว่าทำไมชื่อของเธอถึงหายไปจากบันทึกทุกเล่ม”",
  "คำถามนั้นทำให้ห้องเงียบลง เรนมองช่องว่างบนหน้ากระดาษซึ่งควรเป็นชื่อของเขา ลายมือของพ่อเขียนไว้ครบทุกบรรทัด ยกเว้นตรงนั้น เหลือเพียงรอยขูดสีเทาและรอยไหม้เล็ก ๆ ที่ขอบ เขาเคยคิดว่าเป็นความผิดพลาดของคนคัดลอก แต่ตอนนี้เริ่มไม่แน่ใจว่าความทรงจำที่มีอยู่เป็นของตัวเองทั้งหมดหรือไม่",
  "ก่อนรุ่งสาง ทั้งสองออกจากหอจดหมายเหตุทางประตูหลัง เมืองยังจมอยู่ในหมอกและร้านรวงยังไม่เปิด มีเพียงช่างทำขนมปังตรงหัวมุมที่ยกมือทักลูนาเหมือนทุกเช้า เรนหยุดมองป้ายร้านที่เขียนชื่อถนนด้วยหมึกสีน้ำเงิน ป้ายเดียวกันกับที่เขาเห็นในความฝันจนจำรอยแตกตรงมุมได้ทุกเส้น",
  "เมื่อพ้นกำแพงเมือง ลมเหนือพัดแรงขึ้น กลีบดอกไม้สีเงินปลิวสวนทางกับทิศลมและลอยสูงขึ้นไปบนฟ้า เข็มทิศหยุดหมุน หันปลายเข็มไปทางสะพานหินที่ไม่มีอยู่ในแผนที่เดิม ลูนาขมวดคิ้ว “ถ้ามันพาเราไปยังสถานที่ในฝัน เธอจะยังอยากไปไหม”",
  "เรนใช้เวลาคิดอยู่ครู่หนึ่ง “ฉันอยากรู้ว่าทำไมทุกคนถึงพยายามลืมมัน” เขาตอบ “แล้วถ้าคำตอบเกี่ยวกับฉันจริง ๆ ฉันก็อยากได้ยินจากคนที่อยู่ที่นั่น ไม่ใช่จากหน้ากระดาษที่ถูกแก้ไขแล้ว”",
  "สะพานปรากฏขึ้นเมื่อดวงอาทิตย์แตะขอบฟ้า หินแต่ละก้อนโปร่งใสราวแก้วและมีแสงไหลอยู่ข้างใน ใต้สะพานไม่มีหุบเหว แต่เป็นทะเลหมู่เมฆที่เคลื่อนช้า ๆ ไกลออกไป ยอดหอคอยของเมืองอีกแห่งโผล่พ้นหมอกขึ้นมา ลูนาจับข้อมือเรนไว้แน่นพอให้เขารู้ว่าเธอกลัว แต่ไม่มากพอจะรั้งเขาไว้",
  "ก้าวแรกทำให้เสียงระฆังดังขึ้นอีกครั้ง คราวนี้เสียงมาจากใต้เท้า ทุกก้าวที่เดินไปบนสะพานจะปรากฏภาพสั้น ๆ ในแสงของหิน—มือเด็กคนหนึ่งกำลังวาดดาวบนหน้าต่าง เสียงหัวเราะในห้องครัว และผู้หญิงที่สวมผ้าคลุมสีน้ำเงินกำลังเอ่ยคำสัญญา ภาพสุดท้ายทำให้เรนหยุดเดิน เพราะน้ำเสียงนั้นเหมือนเสียงของแม่ที่เขาจำได้จากความฝัน",
  "ลูนาก้มมองพื้นหิน “ฉันเห็นสถานีรถไฟ” เธอกระซิบ “ทั้งที่ฉันไม่เคยมาที่นี่มาก่อน” บนกระจกใสมีภาพหญิงสาวอีกคนยืนอยู่ข้างเธอ ใบหน้าคล้ายกันจนแทบแยกไม่ออก ทว่าคนในภาพมีรอยแผลเป็นเหนือคิ้วซ้าย ลูนาลูบรอยแผลของตัวเองโดยไม่รู้ตัว",
  "กลางสะพานมีเสาหินเตี้ยตั้งอยู่ บนยอดวางกล่องจดหมายไม้เก่า ภายในมีจดหมายฉบับหนึ่งจ่าหน้าถึงเรน ลายมือบนซองเป็นลายมือของเขาเอง แต่วันที่ระบุคือวันพรุ่งนี้ เรนลังเลก่อนเปิดอ่าน กระดาษด้านในมีเพียงประโยคเดียว—“หากเธอจำทุกอย่างได้ ลูนาจะไม่มีวันกลับบ้าน”",
  "ลูนาถอยออกจากเขาหนึ่งก้าว เสียงลมรอบสะพานสงบลงจนได้ยินเพียงเสียงกระดาษในมือเรน “นี่เป็นคำเตือน หรือคำขู่” เธอถาม เขาไม่ตอบทันที เพราะใต้ข้อความมีรอยหมึกอีกชั้นที่กำลังจางหาย ราวกับมีใครกำลังเขียนต่อจากอีกฟากหนึ่งของเวลา",
  "เข็มทิศส่องแสงขึ้นและฝาเปิดเอง เศษดาวชิ้นเล็กซ่อนอยู่ด้านใน พร้อมภาพสะท้อนของคนสามคนแทนที่จะเป็นสอง เรนเห็นตัวเองในวัยเด็ก เห็นลูนาที่สวมเสื้อคลุมแบบเดียวกับในกระจก และเห็นเงาคนที่สามยืนหันหลังอยู่ไกลออกไป เงานั้นยกมือขึ้นเคาะกระจกจากอีกด้าน",
  "เสียงเคาะดังขึ้นจริง ๆ จากเสาหินใต้กล่องจดหมาย หนึ่งครั้ง สองครั้ง แล้วหยุด เรนพับจดหมายเก็บไว้โดยไม่ให้ลูนาหยุดมอง เขารู้ว่าความลับไม่อาจปลอดภัยขึ้นเพียงเพราะเลือกไม่พูด แต่ในวินาทีนั้น เขาต้องการเวลาอีกเล็กน้อยเพื่อหาคำตอบที่ไม่ทำให้เธอต้องเลือกระหว่างความจริงกับบ้านของตัวเอง",
  "ทั้งคู่เดินต่อไปยังปลายสะพาน เมื่อหมอกเปิดออก ประตูเมืองที่ไม่ปรากฏบนแผนที่ก็เผยตัวอยู่ตรงหน้า เหนือซุ้มประตูมีชื่อสลักไว้เพียงครึ่งเดียว อีกครึ่งถูกลบจนเหลือร่องลึก เรนยกมือแตะหิน และเป็นครั้งแรกที่เขาจำเสียงของแม่ได้ชัดเจน—“ถ้าลูกกลับมา อย่ามาคนเดียว”",
  "ลูนาหันมามองเขา เหมือนรู้ว่าเขาเพิ่งได้ยินบางสิ่ง “เราจะเข้าไปด้วยกัน” เธอบอก ก่อนที่เขาจะทันตอบ ประตูค่อย ๆ เปิดออกเอง และมีแสงอุ่นจากเมืองด้านในทอดยาวมาถึงปลายเท้า ขณะเดียวกัน เข็มทิศกลับชี้ย้อนกลับไปยังบ้านของเธอ",
  "เรนเก็บเข็มทิศลงกระเป๋า เขายังไม่รู้ว่าจดหมายมาจากอนาคตจริงหรือไม่ และไม่รู้ว่าเงาคนที่สามเป็นใคร แต่เขาเริ่มเข้าใจแล้วว่าการเดินทางครั้งนี้ไม่ได้ถามเพียงว่าใครเป็นคนลบชื่อของเขา มันกำลังถามด้วยว่าเมื่อความทรงจำกลับคืนมา เขาจะยอมเสียอะไรเพื่อรักษาคนที่เดินเคียงข้างกันมาตลอด",
];

const generalChapter = [
  "ฝนโปรยลงบนหลังคาเมืองเก่าตั้งแต่ก่อนฟ้าสาง หยดน้ำไหลตามรางทองแดงแล้วตกลงบนพื้นหินเป็นจังหวะไม่สม่ำเสมอ ตัวเอกยืนอยู่ใต้ชายคาร้านที่ปิดไฟ มองถนนเส้นเดิมซึ่งวันนี้ดูแปลกตาไปเพราะมีจดหมายฉบับหนึ่งวางอยู่บนม้านั่ง ไม่มีชื่อผู้ส่ง มีเพียงตราประทับที่เขาคิดว่าตัวเองเคยเห็นในวัยเด็ก",
  "กระดาษด้านในมีกลิ่นจาง ๆ ของควันและหมึกเก่า ข้อความสั้น ๆ บอกให้ไปพบกันที่สถานีปลายทางก่อนรถเที่ยวสุดท้าย พร้อมคำเตือนว่าอย่าพาใครไปด้วย เขาอ่านซ้ำสองครั้ง พยายามหาคำอธิบายที่สมเหตุสมผล แต่ความทรงจำที่ไม่อยากนึกถึงก็กลับชัดขึ้นมาทีละน้อย",
  "เมื่อไปถึงสถานี ผู้คนบางตากว่าที่คิด เสียงประกาศดังแผ่วจากลำโพงที่มีเสียงรบกวน ม้านั่งแถวสุดท้ายมีใครบางคนนั่งหันหลังให้ เสื้อคลุมเปียกฝนและกระเป๋าใบเล็กวางข้างตัว เขาจำท่าทางนั้นได้ก่อนเห็นใบหน้าเสียอีก",
  "“นึกว่าจะไม่มาแล้ว” อีกฝ่ายพูดโดยไม่หันกลับมา น้ำเสียงยังเหมือนเดิมทุกอย่าง ยกเว้นความเหนื่อยล้าที่ซ่อนอยู่ใต้ถ้อยคำ ตัวเอกนั่งลงเว้นระยะหนึ่งที่นั่ง ระหว่างพวกเขามีเรื่องที่ไม่เคยพูดถึงวางอยู่มากกว่ากระเป๋าเดินทางทั้งใบ",
  "รถไฟเที่ยวสุดท้ายเลื่อนเวลาออกไปอีกสิบห้านาที สถานีจึงเงียบพอให้ได้ยินเสียงฝนที่กระทบหลังคา ทั้งคู่เริ่มคุยเรื่องเล็กน้อย—ร้านอาหารที่เคยไป ถนนที่เปลี่ยนไป และคนรู้จักที่ย้ายออกจากเมือง—จนบทสนทนาค่อย ๆ เดินมาถึงวันที่ต่างคนต่างเลือกหายไปจากชีวิตของกันและกัน",
  "ไม่มีใครขอโทษทันที คำขอโทษที่เตรียมมาในใจดูเล็กเกินไปเมื่อวางลงตรงหน้าอีกฝ่าย พวกเขาจึงเริ่มจากการเล่าความจริงคนละส่วน สิ่งที่ตอนนั้นเข้าใจผิด สิ่งที่กลัวจะพูด และสิ่งที่ยังเสียใจแม้เวลาจะผ่านไปหลายปี",
  "บนชานชาลา แสงไฟกะพริบครั้งหนึ่งก่อนกลับมาติด เสียงล้อเหล็กจากทางโค้งดังใกล้เข้ามา อีกฝ่ายยื่นตั๋วใบหนึ่งให้ ตรงมุมมีข้อความเขียนด้วยลายมือที่ตัวเอกจำได้ว่าเป็นของใครบางคนซึ่งจากไปนานแล้ว ประโยคนั้นทำให้ความเงียบระหว่างทั้งคู่เปลี่ยนความหมายไป",
  "“ถ้าเราขึ้นรถไฟขบวนนี้ เรื่องทั้งหมดจะเริ่มใหม่ได้ไหม” เขาถาม คำตอบไม่ได้มาในทันที อีกฝ่ายมองแสงจากปลายรางแล้วค่อยส่ายหน้า “คงเริ่มใหม่ไม่ได้ แต่เราอาจเลือกได้ว่าจะพามันไปต่อยังไง”",
  "ประตูรถไฟเปิดออกพร้อมลมอุ่นและกลิ่นฝุ่นจากเบาะเก่า ตัวเอกมองตั๋วในมือก่อนมองคนข้าง ๆ ไม่มีใครสัญญาว่าทุกอย่างจะง่ายขึ้น ไม่มีใครบอกว่าความเชื่อใจจะกลับมาเหมือนเดิม แต่การก้าวขึ้นไปด้วยกันอาจเป็นคำตอบที่พอสำหรับคืนนี้",
  "รถไฟเคลื่อนออกจากสถานีช้า ๆ เมืองที่คุ้นเคยค่อย ๆ ถอยไปหลังหน้าต่าง ในกระจกมีเงาของคนสองคนซ้อนอยู่กับแสงไฟริมทาง ตัวเอกวางจดหมายไว้บนโต๊ะพับ ไม่ได้เก็บซ่อนเหมือนที่เคยทำ และเป็นครั้งแรกในรอบนานที่เขาไม่รีบหันหนีจากคำถามที่ยังตอบไม่ได้",
  "เมื่อถึงสถานีถัดไป มือถือของเขาสั่นขึ้น หน้าจอแสดงข้อความจากหมายเลขที่ไม่มีชื่อผู้ติดต่อ: “อย่าเชื่อสิ่งที่เขาเล่า เรื่องคืนนั้นยังมีอีกคนอยู่ด้วย” เขาเงยหน้าขึ้น อีกฝ่ายกำลังมองออกไปนอกหน้าต่างโดยไม่รู้ว่าข้อความนั้นมาถึงแล้ว",
  "เขาเลือกไม่ส่งโทรศัพท์ให้ดูในทันที แต่ไม่ได้ลบข้อความทิ้ง เขาบันทึกเวลาและหมายเลขไว้ แล้วเริ่มถามคำถามใหม่ทีละข้อ รถไฟวิ่งต่อไปในคืนฝนพรำ ขณะที่ความจริงซึ่งทั้งคู่หลีกเลี่ยงมานานเริ่มเผยให้เห็นว่าการกลับมาพบกันครั้งนี้อาจไม่ใช่เรื่องบังเอิญ",
];

function Icon({ name }: { name: "back" | "comment" | "more" | "close" | "sun" | "moon" | "share" }) {
  const paths: Record<string, ReactNode> = {
    back: <><path d="m15 18-6-6 6-6" /><path d="M9 12h12" /></>,
    comment: <><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.8-3.2A7.5 7.5 0 1 1 20 11.5Z" /><path d="M8 11h.01M12 11h.01M16 11h.01" /></>,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></>,
    moon: <path d="M20.9 13A8 8 0 0 1 11 3.1 8.5 8.5 0 1 0 20.9 13Z" />,
    share: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.7 10.7 6.6-4.4m-6.6 7 6.6 4.4" /></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function ChatTranscript({ chat }: { chat: NonNullable<Chapter["chat"]> }) {
  return (
    <section className={styles.chat} aria-labelledby="chapter-chat-title">
      <header className={styles.chatHeader}>
        <span className={styles.chatIcon}><Icon name="comment" /></span>
        <div>
          <h2 id="chapter-chat-title">{chat.participants.join(" · ")}</h2>
          <p>บทสนทนา</p>
        </div>
      </header>
      <div className={styles.chatTime}><time dateTime={chat.time}>{chat.time}</time></div>
      <ol className={styles.chatMessages} role="list">
        {chat.messages.map(([speaker, text], index) => (
          <li key={index} className={`${styles.chatMessage} ${speaker === 1 ? styles.chatOutgoing : ""}`}>
            <span>{chat.participants[speaker]}</span>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function StoryReaderPage({ novel, episode, projectId, scheduleBackHref, previewHref }: {
  novel: NovelDetails;
  episode: Chapter;
  projectId?: string;
  scheduleBackHref?: string;
  previewHref?: string;
}) {
  useEffect(() => {
    if (!previewHref) recordStoryOpen({ title: novel.catalogTitle, openedTitle: novel.storageTitle, mode: novel.mode, episode: episode.number });
  }, [novel.catalogTitle, novel.storageTitle, novel.mode, episode.number, previewHref]);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [manualShareUrl, setManualShareUrl] = useState("");
  const moreMenuId = useId();
  const moreActions = useRef<HTMLDivElement>(null);
  const moreTrigger = useRef<HTMLButtonElement>(null);
  const [reaction, setReaction] = useState<(typeof chapterReactions)[number]["id"] | null>(null);
  const [progress, setProgress] = useState(0);
  const chapterContent = useRef<HTMLDivElement>(null);
  const [preferences, setPreferences] = useState(defaultReaderPreferences);
  const isNovel = novel.mode === "novel";
  const isChatChapter = novel.format === "chat" || Boolean(episode.chat || episode.chatPlayback);
  const isComicChapter = novel.mode === "cartoon" || Boolean(episode.comicPages?.length);
  const canAdjustWidth = !isChatChapter && !isComicChapter;
  const useProseLayout = (isNovel || novel.mode === "fanfic") && !isChatChapter && !isComicChapter;
  const keepHeaderVisible = isNovel || novel.mode === "cartoon" || useProseLayout;
  const backPath = novel.mode === "fanfic" ? "/read/fanfic" : novel.mode === "cartoon" ? "/read/cartoon" : "/read";
  const projectQuery = projectId ? `&${new URLSearchParams({ project: projectId })}` : "";
  const backHref = previewHref ?? `${backPath}?title=${encodeURIComponent(novel.storageTitle)}${projectQuery}`;
  const scheduleQuery = scheduleBackHref ? `&${new URLSearchParams({ returnTo: scheduleBackHref })}` : "";
  const chapterLink = (number: number) => previewHref ? `${previewHref}&episode=${number}`
    : `/read/episode?title=${encodeURIComponent(novel.storageTitle)}&episode=${number}&mode=${novel.mode}${projectQuery}${scheduleQuery}`;
  const previous = novel.episodes.find((item) => item.number < episode.number && !item.locked);
  const next = novel.episodes.findLast((item) => item.number > episode.number && !item.locked);
  const paragraphs = useMemo(() => episode.content ? episode.content.split(/\n\s*\n/) : novel.title === "Sky of Tomorrow" ? skyChapter : generalChapter, [episode.content, novel.title]);
  const proseBlocks: Chapter["proseBlocks"] = episode.proseBlocks?.length ? episode.proseBlocks
    : useProseLayout ? [{ id: "chapter-text", kind: "text", document: { text: paragraphs.join("\n\n"), images: [] } }] : undefined;
  const modeLabel: Record<ReadModeId, string> = { novel: "นิยาย", fanfic: "แฟนฟิค", cartoon: "การ์ตูน" };

  useEffect(() => {
    setReaction(null);
    try {
      const saved = localStorage.getItem(`arnspace-reader:${novel.storageTitle}`);
      const parsed = saved ? JSON.parse(saved) as Partial<ReaderPreferences> | null : null;
      const lineHeight = parsed?.lineHeight;
      setPreferences({
        ...defaultReaderPreferences,
        ...parsed,
        lineHeight: typeof lineHeight === "number" && lineHeight >= readerLineHeight.min && lineHeight <= readerLineHeight.max
          ? lineHeight
          : defaultReaderPreferences.lineHeight,
      });
    } catch { /* keep reader usable when storage is unavailable */ }
  }, [novel.storageTitle, episode.number]);

  useEffect(() => {
    const content = chapterContent.current;
    if (isChatChapter || !content) return;
    const update = () => {
      const remaining = content.getBoundingClientRect().bottom - window.innerHeight;
      const scrolled = Math.max(0, window.scrollY);
      setProgress(remaining <= 0 ? 100 : Math.floor((scrolled / (scrolled + remaining)) * 100));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(content);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [isChatChapter, novel.storageTitle, episode.number]);

  useEffect(() => {
    if (!moreOpen) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !moreActions.current?.contains(event.target)) setMoreOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [moreOpen]);

  const updatePreferences = (changes: Partial<ReaderPreferences>) => {
    const updated = { ...preferences, ...changes };
    setPreferences(updated);
    try { localStorage.setItem(`arnspace-reader:${novel.storageTitle}`, JSON.stringify(updated)); } catch { /* optional preference */ }
  };

  function chapterShareUrl() {
    const url = new URL(window.location.href);
    url.searchParams.delete("returnTo");
    url.hash = "";
    return url.href;
  }

  function copyChapterLink() {
    void navigator.clipboard?.writeText(chapterShareUrl()).catch(() => undefined);
  }

  async function shareChapter() {
    const url = chapterShareUrl();
    if (navigator.share) {
      try {
        await navigator.share({ title: `${novel.title} · ตอนที่ ${episode.number}`, url });
        setMoreOpen(false);
        moreTrigger.current?.focus();
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
    } catch {
      setManualShareUrl(url);
    }
  }

  const readerNavigation = (
    <>
      <header className={styles.topbar}>
        <Link href={scheduleBackHref ?? backHref} className={styles.back} aria-label={scheduleBackHref ? "กลับตารางเผยแพร่" : "กลับไปหน้ารายละเอียด"}><Icon name="back" /></Link>
        <Link href={previewHref ?? backPath} className={styles.brand}><Image src="/images/arnspace-logo.webp" alt="ARN SPACE" width={166} height={56} priority /></Link>
        <span className={styles.mode}>{modeLabel[novel.mode]}</span>
        <Link href={backHref} className={styles.storyName}>{novel.title}</Link>
        <span className={styles.separator} />
        <span className={styles.chapterName}>ตอนที่ {episode.number} — {episode.title}</span>
        <div className={styles.tools}>
          {!isComicChapter && <button type="button" onClick={() => { setMoreOpen(false); setSettingsOpen((open) => !open); }} aria-expanded={settingsOpen} aria-label="ตั้งค่าการอ่าน" className={styles.toolText}>Aa</button>}
          {!previewHref && <div className={styles.moreActions} ref={moreActions} onKeyDown={(event) => {
            if (event.key !== "Escape" || !moreOpen) return;
            event.preventDefault();
            setMoreOpen(false);
            moreTrigger.current?.focus();
          }}>
            <button type="button" aria-label="การดำเนินการเพิ่มเติม" aria-expanded={moreOpen} aria-controls={moreMenuId} ref={moreTrigger}
              onClick={() => {
                setSettingsOpen(false);
                setShareCopied(false);
                setManualShareUrl("");
                setMoreOpen((open) => !open);
              }}><Icon name="more" /></button>
            <div id={moreMenuId} className={styles.morePanel} hidden={!moreOpen}>
              <button type="button" className="ds-focus" aria-haspopup="dialog" onClick={() => { setMoreOpen(false); setReportOpen(true); }}>
                <FontAwesomeIcon icon={faFlag} aria-hidden="true" /> รายงานปัญหา
              </button>
              <button type="button" className="ds-focus" onClick={() => void shareChapter()}><Icon name="share" /> แชร์ตอนนี้</button>
              {shareCopied && <p className={styles.shareFeedback} role="status">คัดลอกลิงก์ตอนนี้แล้ว</p>}
              {manualShareUrl && <label className="grid gap-ds-1 p-ds-2 text-ds-meta">
                คัดลอกลิงก์นี้เพื่อแชร์
                <input className="ds-input w-full min-w-0 px-ds-2 py-ds-1 text-ds-body-sm"
                  type="url" readOnly value={manualShareUrl} onFocus={(event) => event.currentTarget.select()} />
              </label>}
            </div>
          </div>}
        </div>
      </header>
      {!isChatChapter && <div className={styles.progressLine} role="progressbar" aria-label="ความคืบหน้าของตอน" aria-valuenow={progress}>
        <div className={styles.progressTrack}><div style={{ width: `${progress}%` }} /></div>
        <span aria-hidden="true">{progress}%</span>
      </div>}

      {!isComicChapter && settingsOpen && <aside className={styles.settings} aria-label="การตั้งค่าการอ่าน">
        <div className={styles.settingsHead}><strong>การตั้งค่าการอ่าน</strong><button type="button" onClick={() => setSettingsOpen(false)} aria-label="ปิดการตั้งค่า"><Icon name="close" /></button></div>
        <label>ขนาดตัวอักษร <span>{preferences.size}px</span><input type="range" min="16" max="25" value={preferences.size} onChange={(event) => updatePreferences({ size: Number(event.target.value) })} /></label>
        {useProseLayout && <label>
          ระยะห่างระหว่างบรรทัด <span aria-hidden="true">{preferences.lineHeight.toFixed(2)}×</span>
          <input type="range" min={readerLineHeight.min} max={readerLineHeight.max} step={readerLineHeight.step}
            value={preferences.lineHeight} aria-valuetext={`${preferences.lineHeight.toFixed(2)} เท่าของขนาดตัวอักษร`}
            onChange={(event) => updatePreferences({ lineHeight: event.currentTarget.valueAsNumber })} />
        </label>}
        {!isChatChapter && <div><span>ธีมการอ่าน</span><div className={styles.settingButtons}><button type="button" aria-pressed={preferences.theme === "night"} onClick={() => updatePreferences({ theme: "night" })}><Icon name="moon" /> กลางคืน</button><button type="button" aria-pressed={preferences.theme === "paper"} onClick={() => updatePreferences({ theme: "paper" })}><Icon name="sun" /> กระดาษ</button></div></div>}
        {canAdjustWidth && (
          <div className={styles.widthSettings}><span>ความกว้างเนื้อหา</span><div className={styles.settingButtons}><button type="button" aria-pressed={preferences.width === "narrow"} onClick={() => updatePreferences({ width: "narrow" })}>อ่านสบาย</button><button type="button" aria-pressed={preferences.width === "wide"} onClick={() => updatePreferences({ width: "wide" })}>กว้างขึ้น</button></div></div>
        )}
      </aside>}
    </>
  );

  return (
    <main className={styles.reader} data-mode={novel.mode} data-layout={useProseLayout ? "prose" : undefined} data-theme={isChatChapter || isComicChapter ? defaultReaderPreferences.theme : preferences.theme} style={{
      "--reader-size": `${isComicChapter ? defaultReaderPreferences.size : preferences.size}px`,
      "--reader-prose-line-height": useProseLayout ? preferences.lineHeight : undefined,
    } as CSSProperties}>
      <div className={styles.backdrop} style={{ backgroundImage: `linear-gradient(90deg, var(--reader-paper) 0%, color-mix(in srgb, var(--reader-paper) 88%, transparent) 22%, color-mix(in srgb, var(--reader-paper) 90%, transparent) 78%, var(--reader-paper) 100%), linear-gradient(0deg, var(--reader-paper), transparent 55%, var(--reader-paper)), url("${novel.image}")` }} />
      {keepHeaderVisible ? <div className={styles.pinnedHeader}>{readerNavigation}</div> : readerNavigation}
      {reportOpen && <ContentReportDialog target={{
        kind: "episode",
        id: `${novel.mode}:${projectId ?? novel.catalogTitle}:${episode.number}`,
        contextId: projectId ?? novel.catalogTitle,
        context: `${novel.title} · ตอนที่ ${episode.number} — ${episode.title}`,
      }} onClose={() => { setReportOpen(false); moreTrigger.current?.focus(); }} />}
      <article className={`${styles.article} ${canAdjustWidth && preferences.width === "wide" ? styles.wide : ""}`}>
        <div ref={chapterContent}>
          <header className={styles.chapterHeader}>
            <p className={styles.eyebrow}>ตอนที่ {episode.number}{episode.chat || episode.chatPlayback ? " · แบบแชท" : ""}</p>
            <h1>{episode.title}</h1>
            <p className={styles.bookTitle}>{novel.title}</p>
            <Link className={styles.author} href={`/writers/${novel.authorSlug}`}><Image src={novel.authorAvatar} alt="" width={34} height={34} /> <span>{novel.author}</span><span className={styles.verified}>✓</span></Link>
            {previewHref ? <p className={styles.meta}>ตัวอย่างสำหรับนักเขียน</p> : (
              <div className={styles.meta}><span>◷ &nbsp;{new Intl.DateTimeFormat("th-TH-u-ca-gregory", { dateStyle: "medium" }).format(new Date(`${episode.date}T00:00:00Z`))}</span><span>◉ &nbsp;32.6K อ่าน</span><a href="#episode-discussions" className="ds-focus underline-offset-2 hover:underline">ความคิดเห็น</a></div>
            )}
          </header>
          {episode.comicPages?.length ? (
            <ol aria-label="หน้าการ์ตูน" className="mx-auto grid max-w-2xl gap-ds-5">
              {episode.comicPages.map((page, index) => (
                <li key={index}>
                  <Image src={page.src} alt={page.alt || page.caption || `ภาพการ์ตูนหน้า ${index + 1}`} width={page.width} height={page.height}
                    sizes="(min-width: 768px) 672px, 92vw" unoptimized={page.src.startsWith("data:")}
                    className="mx-auto h-auto w-full max-w-full rounded-ds-sm" />
                </li>
              ))}
            </ol>
          ) : episode.chatPlayback ? (
            <StoryChatPlayback key={`${novel.catalogTitle}-${episode.number}`} {...episode.chatPlayback}
              chapterTitle={episode.title} chatTheme={episode.chatPlayback.theme ?? defaultWriterChatTheme} textSize="var(--reader-size)" />
          ) : episode.chat ? <ChatTranscript chat={episode.chat} /> : proseBlocks ? (
            <StoryProseBlocks blocks={proseBlocks} />
          ) : (
            <div className={styles.prose}>{paragraphs.map((text, index) => <p key={index} className="whitespace-pre-wrap break-words">{text}</p>)}</div>
          )}
        </div>
        <div className={styles.endMark}><span /> จบตอนที่ {episode.number} <span /></div>
        {!previewHref && <div className={styles.reactions} role="group" aria-label="ปฏิกิริยาและแชร์ตอนนี้">
          {chapterReactions.map(({ id, label, icon, count }) => {
            const selected = reaction === id;
            return <button key={id} type="button" className="ds-focus" data-action={id} aria-pressed={selected}
              onClick={() => setReaction((current) => current === id ? null : id)}>
              <span className={styles.reactionIcon}><FontAwesomeIcon icon={icon} aria-hidden="true" /></span>
              <span>{label}<small>{reactionCount.format(count + Number(selected))}</small></span>
            </button>;
          })}
          <button type="button" className="ds-focus" data-action="share" onClick={copyChapterLink}>
            <span className={styles.reactionIcon}><FontAwesomeIcon icon={faShareNodes} aria-hidden="true" /></span>
            <span>แชร์ตอนนี้</span>
          </button>
        </div>}
        <nav className={styles.chapterNav} aria-label="เปลี่ยนตอน">
          {previous ? <Link href={chapterLink(previous.number)}><span>← &nbsp;ตอนที่ {previous.number}</span><small>{previous.title}</small></Link> : <span />}
          {next ? <Link className={styles.next} href={chapterLink(next.number)}><span>อ่านตอนที่ {next.number} &nbsp;→</span><small>{next.title}</small></Link> : <Link className={styles.next} href={backHref}><span>กลับหน้ารายละเอียด</span></Link>}
        </nav>
        {!previewHref && (
          <div className="mt-ds-4">
            <StoryDiscussions key={`${novel.mode}:${novel.catalogTitle}:${episode.number}`} novel={novel} episode={episode.number} />
          </div>
        )}
      </article>
    </main>
  );
}
