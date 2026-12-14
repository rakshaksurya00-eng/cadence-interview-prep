import React from "react";
import { QUESTION_BANK } from "@/data/questions";
import { PracticeSessionClient } from "@/components/PracticeSessionClient";

export function generateStaticParams() {
  return QUESTION_BANK.map((q) => ({ id: q.id }));
}

export default async function PracticeQuestionPage(
  props: PageProps<"/practice/[id]">
) {
  const { id } = await props.params;
  return <PracticeSessionClient questionId={id} />;
}
