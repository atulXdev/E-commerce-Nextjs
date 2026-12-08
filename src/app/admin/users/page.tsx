import { Suspense } from "react";
import { connection } from "next/server";
import connectDB from "@/lib/mogodb";
import { requireAdminOrRedirect } from "@/lib/auth-helpers";
import User from "@/models/User";
import Order from "@/models/Order";

async function AdminUsersContent() {
  await connection();
  await requireAdminOrRedirect("/admin/users");
  await connectDB();

  const [users, orderCounts] = await Promise.all([
    User.find().sort({ createdAt: -1 }).lean(),
    Order.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$user", count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(orderCounts.map((o) => [String(o._id), o.count]));

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3">Orders</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {users.map((u) => (
            <tr key={String(u._id)}>
              <td className="px-4 py-3 font-medium text-slate-900">{u.name}</td>
              <td className="px-4 py-3 text-slate-600">{u.email}</td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    u.role === "ADMIN"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {u.role}
                </span>
              </td>
              <td className="px-4 py-3">{countMap.get(String(u._id)) ?? 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Users</h1>
      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-xl bg-white" />
        }
      >
        <AdminUsersContent />
      </Suspense>
    </div>
  );
}
