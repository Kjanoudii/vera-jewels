export const dynamic = 'force-dynamic'
import prisma from "@/lib/db";
import NewsletterManager from "./NewsletterManager";

export const metadata = { title: "Newsletter - Admin" };

export default async function NewsletterPage() {
  const subscribers = await prisma.newsletterSubscriber.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <NewsletterManager subscribers={subscribers} />;
}
