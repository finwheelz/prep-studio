import { Suspense } from "react";
import { notFound } from "next/navigation";
import { TOPICS, TRACK_META, topicById } from "@/data/syllabus";
import { QuizRunner } from "./QuizRunner";
import { EXAMS } from "@/data/exams";

const MIX = ["mix-all", "mix-due", "mix-weak", "mix-apti-daily", "mix-apti-place", ...TRACK_META.map((t) => `mix-${t.id}`), ...EXAMS.map((e) => `mix-exam-${e.id}`)];

export function generateStaticParams() {
  return [...TOPICS.map((t) => ({ id: t.id })), ...MIX.map((id) => ({ id }))];
}

export default function Page({ params }: { params: { id: string } }) {
  if (!topicById(params.id) && !MIX.includes(params.id)) notFound();
  return (
    <Suspense fallback={null}>
      <QuizRunner id={params.id} />
    </Suspense>
  );
}
