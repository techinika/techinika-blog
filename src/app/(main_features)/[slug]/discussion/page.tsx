import { redirect } from "next/navigation";

export default async function DiscussionRedirectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/${slug}#discussion`);
}
