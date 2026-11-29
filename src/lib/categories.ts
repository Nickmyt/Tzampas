import { cache } from "react";
import { prisma } from "@/lib/prisma";

// cache(): Header and the homepage share one query per request.
export const getCategoryTree = cache(() =>
  prisma.category.findMany({
    where: { parentId: null },
    include: { children: true },
    orderBy: { name: "asc" },
  })
);
