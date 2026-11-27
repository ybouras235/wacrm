import { getContent } from "@/lib/content/store";
import { AdminHeader } from "@/components/admin/page-header";
import { PasswordForm, SettingsForms } from "@/components/admin/settings-forms";

export default async function AdminSettings() {
  const content = await getContent();
  return (
    <>
      <AdminHeader title="Pages & réglages" />
      <SettingsForms
        settings={content.settings}
        looks={content.looks.map((l) => ({ value: l.id, label: l.name }))}
        collections={content.collections.map((c) => ({ value: c.id, label: c.name }))}
      />
      <div className="mt-10">
        <PasswordForm />
      </div>
    </>
  );
}
