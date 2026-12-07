import { redirect } from "next/navigation"

import { isAuthenticated } from "@/lib/auth-server"
import { UserManagementView } from "./UserManagementView"

export default async function UserManagementPage() {
  if (!(await isAuthenticated())) {
    redirect("/login")
  }

  return <UserManagementView />
}
