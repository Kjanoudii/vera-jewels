export const dynamic = 'force-dynamic'
import prisma from "@/lib/db";
import OrdersManager from "./OrdersManager";
import NewOrderButton from "./NewOrderButton";

export default async function AdminOrders() {
  const orders = await prisma.order.findMany({
    include: { items: true, user: { select: { email: true, phone: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-light text-gray-800 mb-1">Orders</h1>
          <p className="text-sm text-gray-400 font-light">{orders.length} order{orders.length !== 1 ? "s" : ""}</p>
        </div>
        <NewOrderButton />
      </div>

      <OrdersManager orders={orders} />
    </div>
  );
}
