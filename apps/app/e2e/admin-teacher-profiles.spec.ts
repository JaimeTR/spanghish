import { expect, test, type Page } from "@playwright/test";
import { adminClient, expectNoAxeViolations, expectPath, login, USERS } from "./fixtures";

// PNG 1x1 válido (el navegador lo decodifica para medirlo).
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

const REQUIRED_PAIRS = ["Texto alternativo de la foto", "Rol", "Frase destacada", "Descripción SEO", "Introducción", "Biografía"];

async function loginAdmin(page: Page) {
  await login(page, USERS.admin);
  await expectPath(page, "/es/admin");
}

/** Rellena un campo bilingüe: el grupo se llama como su leyenda y dentro hay "Español" y "English". */
async function fillPair(page: Page, legend: string, es: string, en: string) {
  const group = page.getByRole("group", { name: legend, exact: true });
  await group.getByLabel("Español").fill(es);
  await group.getByLabel("English").fill(en);
}

const accounts: string[] = [];

/** La ficha nace de una cuenta de docente sin ficha: se crea una temporal y se abre su fila. */
async function fillNewProfile(page: Page, slug: string, name: string) {
  const email = `e2e-ficha-${Date.now()}@spanglish.test`;
  const created = await adminClient().auth.admin.createUser({
    email,
    email_confirm: true,
    app_metadata: { initial_role: "teacher" },
    user_metadata: { full_name: `Cuenta ${slug}` },
  });
  expect(created.error).toBeNull();
  accounts.push(created.data.user!.id);
  await page.goto("/es/admin/teachers");
  await page.getByRole("row").filter({ hasText: email }).getByRole("button", { name: "Crear ficha pública" }).click();
  const form = page.getByRole("dialog", { name: "Crear ficha pública" });
  await form.getByLabel("Identificador URL").fill(slug);
  await form.getByLabel("Nombre", { exact: true }).fill(name);
  for (const legend of REQUIRED_PAIRS) await fillPair(page, legend, `${legend} ${slug}`, `EN ${legend} ${slug}`);
  return email;
}

async function createProfile(page: Page, slug: string, name = `E2E Docente ${slug}`) {
  const email = await fillNewProfile(page, slug, name);
  await page.getByRole("button", { name: "Crear perfil" }).click();
  await expect(page).toHaveURL(/\/es\/admin\/teachers\/profiles\/[0-9a-f-]+\?saved=1/);
  return email;
}

test.afterEach(async () => {
  const db = adminClient();
  const { data } = await db.from("teacher_profiles").select("id,photo_path").like("slug", "e2e-%");
  for (const row of data ?? []) if (row.photo_path) await db.storage.from("content-media").remove([row.photo_path]);
  if (data?.length) await db.from("teacher_profiles").delete().in("id", data.map((r) => r.id));
  for (const id of accounts.splice(0)) await db.auth.admin.deleteUser(id);
});

test("admin creates a bilingual teacher profile and sees it hidden from the web in the list", async ({ page }) => {
  await loginAdmin(page);
  const email = await createProfile(page, `e2e-${Date.now()}`);
  await page.goto("/es/admin/teachers");
  await expect(page.getByRole("row").filter({ hasText: email })).toContainText("Oculta");
});

test("a duplicate slug shows the error on the slug field", async ({ page }) => {
  const slug = `e2e-${Date.now()}`;
  await loginAdmin(page);
  await createProfile(page, slug);
  await fillNewProfile(page, slug, "Otra persona");
  await page.getByRole("button", { name: "Crear perfil" }).click();
  const field = page.getByLabel("Identificador URL");
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await expect(page).toHaveURL(/\/es\/admin\/teachers$/);
});

test("shows and hides a teacher profile on the web", async ({ page }) => {
  await loginAdmin(page);
  const email = await createProfile(page, `e2e-${Date.now()}`);
  await page.goto("/es/admin/teachers");
  const row = page.getByRole("row").filter({ hasText: email });
  await row.getByRole("button", { name: "Mostrar en la web" }).click();
  await expect(row).toContainText("Visible en la web");
  await row.getByRole("button", { name: "Ocultar de la web" }).click();
  await expect(row).toContainText("Oculta");
});

test("uploads a PNG teacher photo", async ({ page }) => {
  const slug = `e2e-${Date.now()}`;
  await loginAdmin(page);
  await createProfile(page, slug);
  await page.getByLabel("Seleccionar foto del perfil").setInputFiles({ name: "tiny.png", mimeType: "image/png", buffer: PNG });
  await expect(page.getByRole("status").filter({ hasText: "Archivo adjuntado." })).toBeVisible();
});

test("invalid and missing profile ids return 404", async ({ page }) => {
  await loginAdmin(page);
  expect((await page.goto("/es/admin/teachers/profiles/not-a-uuid"))?.status()).toBe(404);
  expect((await page.goto("/es/admin/teachers/profiles/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"))?.status()).toBe(404);
});

test("a teacher cannot open the public profile admin", async ({ page }) => {
  await login(page, USERS.teacher);
  await page.goto("/es/admin/teachers/profiles");
  await expect(page).not.toHaveURL(/\/admin\/teachers\/profiles/);
});

test("profile pages have no axe violations (desktop and 375px)", async ({ page }) => {
  await loginAdmin(page);
  await createProfile(page, `e2e-${Date.now()}`);
  const profile = new URL(page.url()).pathname;
  for (const path of ["/es/admin/teachers", profile]) {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectNoAxeViolations(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await expectNoAxeViolations(page);
  }
});
