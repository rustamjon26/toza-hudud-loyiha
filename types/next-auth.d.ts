import type { DefaultSession } from "next-auth";
import type { Role } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      phone: string;
      role: Role;
      districtId: string | null;
      mahallaId: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    phone: string;
    role: Role;
    districtId: string | null;
    mahallaId: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    phone: string;
    role: Role;
    districtId: string | null;
    mahallaId: string | null;
  }
}
