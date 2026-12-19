export const dynamic = 'force-dynamic'
import prisma from "@/lib/db";
import MessagesManager from "./MessagesManager";

export default async function AdminMessages() {
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="p-10 space-y-8">
      <div>
        <h1 className="text-2xl font-light text-gray-800 mb-1">Messages</h1>
        <p className="text-sm text-gray-400 font-light">
          {messages.length} message{messages.length !== 1 ? "s" : ""}
          {unreadCount > 0 && `, ${unreadCount} unread`}
        </p>
      </div>
      <MessagesManager messages={messages} />
    </div>
  );
}
