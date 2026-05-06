import { Header } from "@/components/layouts/header";
import { CategoryService } from "@/services/category";

export default async function ImmersiveLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { data: categories } = await CategoryService.common.getAllCategories({ pageSize: 1000 });

  const navbarCategories = [
    { name: "全部", href: "/" },
    ...categories.map((c: { name: string }) => ({ name: c.name, href: `/?category=${c.name}` }))
  ];

  return (
    <>
      <Header categories={navbarCategories} />
      <main className="flex-1">{children}</main>
      {/* 沉浸式布局：无 Footer */}
    </>
  );
}
