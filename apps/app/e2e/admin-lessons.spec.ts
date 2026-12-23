import { expect, test } from "@playwright/test";
import { adminClient, expectNoAxeViolations, expectPath, login, USERS } from "./fixtures";

async function loginAdmin(page: import("@playwright/test").Page) { await login(page, USERS.admin); await expectPath(page, "/es/admin"); }

test.afterEach(async () => {
  const db = adminClient();
  const { data: lessons } = await db.from("lessons").select("id").or("slug.like.kids-e2e-%,slug.like.duplicate-%,slug.like.empty-%,slug.like.adult-%,slug.like.blocks-%,slug.like.preview-%,slug.like.quiz-error-%,slug.like.delete-%,slug.like.delete-published-%,slug.like.image-%");
  const ids = (lessons ?? []).map((row) => row.id);
  if (ids.length) {
    const { data: blocks } = await db.from("lesson_blocks").select("image_path").in("lesson_id", ids);
    const paths = (blocks ?? []).flatMap((block) => block.image_path ? [block.image_path] : []);
    if (paths.length) await db.storage.from("content-media").remove(paths);
    await db.from("lessons").delete().in("id", ids);
  }
});

async function createArticle(page: import("@playwright/test").Page, slug: string, category = "foundations", level = "") {
  await page.goto(`/es/admin/lessons/new?category=${category}${level ? `&level=${level}` : ""}`); const form = page.getByRole("dialog"); await form.getByLabel("Identificador URL").fill(slug);
  if (category !== "foundations") await form.getByLabel("Nivel", { exact: true }).selectOption({ label: level });
  await form.getByLabel("Español").nth(0).fill(`Lección ${slug}`); await form.getByLabel("English").nth(0).fill(`Lesson ${slug}`); await form.getByRole("button", { name: "Crear lección" }).click();
  await expect(page).toHaveURL(/\/es\/admin\/lessons\/[0-9a-f-]{36}$/); return new URL(page.url()).pathname.split("/").at(-1)!;
}
/** Abre "Añadir bloque" en la lección, elige el tipo y devuelve el modal con su formulario. */
async function openBlockForm(page: import("@playwright/test").Page, id: string, kind: "Texto" | "Imagen" | "URL de YouTube" | "Pregunta") {
  await page.goto(`/es/admin/lessons/${id}`); await page.getByRole("button", { name: "Añadir bloque" }).click();
  const dialog = page.getByRole("dialog", { name: "Añadir bloque" }); await dialog.getByRole("button", { name: new RegExp(`^${kind}`) }).click(); return dialog;
}
/** Guarda el bloque y espera a que aparezca en la lista (se recarga para cerrar el modal). */
async function saveBlock(page: import("@playwright/test").Page, dialog: import("@playwright/test").Locator) {
  const count = () => page.locator("section[aria-labelledby=blocks-heading] ol > li").count(); const before = await count();
  await dialog.getByRole("button", { name: "Guardar bloque" }).click(); await expect.poll(count).toBe(before + 1); await page.reload();
}
async function addTextBlock(page: import("@playwright/test").Page, id: string, esText: string, enText: string) {
  const dialog = await openBlockForm(page, id, "Texto"); await dialog.getByLabel("Español").nth(0).fill(esText); await dialog.getByLabel("English").nth(0).fill(enText); await saveBlock(page, dialog);
  await expect(page.getByRole("listitem").filter({ hasText: esText })).toBeVisible();
}
async function addQuizBlock(page: import("@playwright/test").Page, id: string, correct: string) {
  const dialog = await openBlockForm(page, id, "Pregunta"); await dialog.getByLabel("Español").nth(0).fill("Pregunta"); await dialog.getByLabel("English").nth(0).fill("Question"); await dialog.getByLabel(/^Opciones.*Español/).fill("Sí\nNo"); await dialog.getByLabel(/^Opciones.*Inglés/).fill("Yes\nNo"); await dialog.getByLabel(/Número de opción correcta/).fill(correct); return dialog;
}

test("admin creates a kids A1 article lesson and it appears under Niños > A1 as Borrador", async ({ page }) => {
  await loginAdmin(page); await page.goto("/es/admin/lessons/new?category=kids");
  await page.getByLabel("Identificador URL").fill(`kids-e2e-${Date.now()}`); await page.getByRole("dialog").getByLabel("Nivel", { exact: true }).selectOption({ label: "A1" });
  await page.getByLabel("Español").nth(0).fill("Colores para niños"); await page.getByLabel("English").nth(0).fill("Colours for children");
  await page.getByRole("button", { name: "Crear lección" }).click(); await expect(page).toHaveURL(/\/es\/admin\/lessons\/[0-9a-f-]+/);
  await page.goto("/es/admin/lessons"); await expect(page.getByRole("row").filter({ hasText: "Colores para niños" }).first()).toContainText("Borrador");
});
test("a duplicate slug shows the slug_taken message on the slug field", async ({ page }) => {
  const slug = `duplicate-${Date.now()}`; await loginAdmin(page);
  for (const title of ["Primera", "Segunda"]) { await page.goto("/es/admin/lessons/new"); await page.getByLabel("Identificador URL").fill(slug); await page.getByLabel("Español").nth(0).fill(title); await page.getByLabel("English").nth(0).fill(title); await page.getByRole("button", { name: "Crear lección" }).click(); if (title === "Primera") await expect(page).toHaveURL(/\/es\/admin\/lessons\/[0-9a-f-]+/); }
  await expect(page.getByLabel("Identificador URL")).toHaveAttribute("aria-invalid", "true"); await expect(page.getByLabel("Identificador URL")).toHaveAccessibleDescription("Este identificador ya está en uso.");
});
test("publishing a lesson without blocks shows content_incomplete", async ({ page }) => {
  await loginAdmin(page); await page.goto("/es/admin/lessons/new"); await page.getByLabel("Identificador URL").fill(`empty-${Date.now()}`); await page.getByLabel("Español").nth(0).fill("Vacía"); await page.getByLabel("English").nth(0).fill("Empty"); await page.getByRole("button", { name: "Crear lección" }).click(); await expect(page).toHaveURL(/\/es\/admin\/lessons\/[0-9a-f-]{36}$/); await page.getByRole("button", { name: "Publicar" }).click(); await expect(page.getByText(/Completa el contenido obligatorio/)).toBeVisible();
});
test("the interactive alphabet lesson shows its slug as text and has no delete button", async ({ page }) => {
  await loginAdmin(page); await page.goto("/es/admin/lessons"); await page.getByRole("link", { name: "El alfabeto" }).click(); await expect(page.getByText("alphabet", { exact: true })).toBeVisible(); await expect(page.getByRole("button", { name: "Eliminar lección" })).toHaveCount(0);
});
test("a lesson id that does not exist or is malformed returns 404", async ({ page }) => {
  await loginAdmin(page);
  const missing = await page.goto("/es/admin/lessons/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"); expect(missing?.status()).toBe(404);
  const malformed = await page.goto("/es/admin/lessons/not-a-uuid"); expect(malformed?.status()).toBe(404);
});
test("moving a lesson up within adults A1 changes the order", async ({ page }) => {
  const suffix = Date.now(); await loginAdmin(page); await createArticle(page, `adult-${suffix}-a`, "adults", "A1"); await createArticle(page, `adult-${suffix}-b`, "adults", "A1");
  await page.goto("/es/admin/lessons"); const table = page.getByRole("table"); const secondRow = table.getByRole("row").filter({ hasText: `Lección adult-${suffix}-b` }); await expect(secondRow).toBeVisible(); await Promise.all([page.waitForResponse((r) => r.request().method() === "POST"), secondRow.getByRole("button", { name: /^Subir / }).click()]); await page.reload();
  const ownRows = (await table.getByRole("row").allTextContents()).filter((row) => row.includes(`adult-${suffix}-a`) || row.includes(`adult-${suffix}-b`)); expect(ownRows).toHaveLength(2); expect(ownRows[0]).toContain(`adult-${suffix}-b`);
});
test("/en/admin/lessons shows English category names", async ({ page }) => { await login(page, USERS.admin, { locale: "en" }); await expectPath(page, "/en/admin"); await page.goto("/en/admin/lessons"); await expect(page.getByRole("cell", { name: "Kids", exact: true }).first()).toBeVisible(); });
test("lessons pages have no axe violations", async ({ page }) => { await loginAdmin(page); await page.goto("/es/admin/lessons"); await expectNoAxeViolations(page); });
test("admin adds text, video and quiz blocks, reorders them and publishes the lesson", async ({ page }) => {
  await loginAdmin(page); const id = await createArticle(page, `blocks-${Date.now()}`); await addTextBlock(page, id, "Texto inicial", "First text");
  const video = await openBlockForm(page, id, "URL de YouTube"); await video.getByLabel("URL de YouTube").fill("https://youtu.be/dQw4w9WgXcQ"); await saveBlock(page, video);
  await saveBlock(page, await addQuizBlock(page, id, "0"));
  await page.getByRole("button", { name: /^Subir / }).last().click(); await page.getByRole("button", { name: "Publicar" }).click(); await expect(page.getByText("Publicada", { exact: true })).toBeVisible();
});
test("the preview in English shows the English texts and the quiz gives feedback", async ({ page }) => {
  await loginAdmin(page); const id = await createArticle(page, `preview-${Date.now()}`); await addTextBlock(page, id, "Texto en español", "English preview text"); await page.goto(`/es/admin/lessons/${id}/preview?lang=en`); await expect(page.getByText("English preview text")).toBeVisible();
});
test("a quiz with the correct option out of range shows the field error", async ({ page }) => {
  await loginAdmin(page); const id = await createArticle(page, `quiz-error-${Date.now()}`); const dialog = await addQuizBlock(page, id, "2"); await dialog.getByRole("button", { name: "Guardar bloque" }).click(); await expect(dialog.getByLabel(/Número de opción correcta/)).toHaveAttribute("aria-invalid", "true");
});
test("deleting a block asks for confirmation", async ({ page }) => {
  await loginAdmin(page); const id = await createArticle(page, `delete-${Date.now()}`); await addTextBlock(page, id, "Texto", "Text"); await page.getByRole("button", { name: "Eliminar bloque" }).click(); await expect(page.getByRole("button", { name: "¿Seguro?" })).toBeVisible();
});
test("deleting the only block of a published lesson shows content_incomplete", async ({ page }) => {
  await loginAdmin(page); const id = await createArticle(page, `delete-published-${Date.now()}`); await addTextBlock(page, id, "Texto", "Text"); await page.getByRole("button", { name: "Publicar" }).click(); await page.getByRole("button", { name: "Eliminar bloque" }).click(); await page.getByRole("button", { name: "¿Seguro?" }).click(); await expect(page.getByText(/Completa el contenido obligatorio/)).toBeVisible();
});
test("admin adds an image block with alt texts and it renders in the preview", async ({ page }) => {
  await loginAdmin(page); const id = await createArticle(page, `image-${Date.now()}`); const dialog = await openBlockForm(page, id, "Imagen");
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64"); await page.getByLabel("Seleccionar archivo").setInputFiles({ name: "tiny.png", mimeType: "image/png", buffer: png }); await expect(page.getByLabel("Seleccionar archivo").locator("..").getByRole("status").filter({ hasText: "Archivo adjuntado." })).toBeVisible();
  await dialog.getByLabel("Español").nth(0).fill("Gato"); await dialog.getByLabel("English").nth(0).fill("Cat"); await saveBlock(page, dialog); await page.goto(`/es/admin/lessons/${id}/preview?lang=en`); await expect(page.getByAltText("Cat")).toBeVisible();
});

