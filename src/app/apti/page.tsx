import { Suspense } from "react";
import { Apti } from "./Apti";

export const metadata = { title: "Aptitude: OA, CAT, GMAT · Prep Studio" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Apti />
    </Suspense>
  );
}
