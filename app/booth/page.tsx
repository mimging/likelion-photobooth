import type { Metadata } from "next";
import { Booth } from "@/components/booth/booth";
import { findSettingsProblem, hasBoothSession } from "@/lib/server/session";

export const metadata: Metadata = { title: "부스 | 멋사대학 네컷" };

export default async function BoothPage({ searchParams }: PageProps<"/booth">) {
  const problem = findSettingsProblem();
  if (problem) return <p style={{ padding: 40, fontSize: 24 }}>{problem}</p>;

  // /booth?setup으로 열면 PIN과 카메라 위치를 다시 정할 수 있다.
  const isSetup = "setup" in (await searchParams);
  return <Booth isUnlocked={!isSetup && (await hasBoothSession())} />;
}
