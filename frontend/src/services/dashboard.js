import { api } from "./api";

const dashboardPathByRole = {
  student: "/students/dashboard",
  teacher: "/teachers/dashboard",
  admin_scolarite: "/admin/dashboard",
  super_admin: "/superadmin/dashboard",
};

export async function fetchDashboard(role, token) {
  const path = dashboardPathByRole[role];

  if (!path) {
    throw new Error(`Unsupported role: ${role}`);
  }

  return api.get(path, token);
}
