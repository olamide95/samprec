import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CollectionPage } from "@/components/dashboard/CollectionPage";
import { registry } from "@/lib/dashboard/registry";

export const dynamicParams = false;

export function generateStaticParams() {
  return registry.filter((d) => d.id !== "tasks").map((d) => ({ collection: d.id }));
}

export default async function Page({ params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params;
  if (!registry.some((d) => d.id === collection)) notFound();
  return (
    <Suspense>
      <CollectionPage id={collection} />
    </Suspense>
  );
}
