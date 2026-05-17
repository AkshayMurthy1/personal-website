import type { Metadata } from "next";
import { ResumePageContent } from "../../components/ResumePageContent";

export const metadata: Metadata = {
  title: "Akshay Murthy · Resume",
  description: "Selected resume highlights for Akshay Murthy.",
};

export default function ResumePage() {
  return <ResumePageContent />;
}
