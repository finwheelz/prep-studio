import { notFound } from "next/navigation";
import { EXAMS, examById } from "@/data/exams";
import { ExamPage } from "./ExamPage";

export function generateStaticParams() {
  return EXAMS.map((e) => ({ id: e.id }));
}

export function generateMetadata({ params }: { params: { id: string } }) {
  const e = examById(params.id);
  return { title: e ? `${e.name} pattern · Prep Studio` : "Prep Studio" };
}

export default function Page({ params }: { params: { id: string } }) {
  if (!examById(params.id)) notFound();
  return <ExamPage id={params.id} />;
}
