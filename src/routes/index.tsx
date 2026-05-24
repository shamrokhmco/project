import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "اللوحة التنفيذية | منظومة التكلفة الجراحية" },
      { name: "description", content: "نظرة تنفيذية شاملة على تكلفة المستفيد الجراحي والكفاءة التشغيلية للحملات الخيرية." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  return <Navigate to="/calculator" />;
}
