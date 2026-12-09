/**
 * Small UX fixes for the Keystatic editor (/keystatic), applied to
 * node_modules/@keystatic/core after every `npm install` (package.json →
 * "postinstall"). Keystatic has no settings for these, so the script edits its
 * built editor file:
 *
 *   1. Save shows "Changes saved" (collections and singletons such as Footer).
 *   2. Save stays greyed out until something is changed, so nothing is saved twice.
 *   3. Creating an entry shows "Entry created" and goes back to the list, where
 *      the new entry can be seen (Keystatic opened the new entry instead,
 *      which looked like nothing had happened).
 *   4. Deleting an entry shows "Entry deleted".
 *   5. Closing or reloading the tab with unsaved changes asks for confirmation.
 *   6. The Delete prompt suggests hiding the entry instead (untick "Visible on
 *      the website" / "Accepting applications"), which can be undone any time.
 *   7. Yes/No switches show as "Yes" / "No" in the lists (not true/false), so
 *      the "Visible on the website" column shows which entries are hidden.
 *   8. The "Edit item" pop-up (footer columns, sections, links…) gets a Cancel
 *      button and an X. Keystatic applies edits there as you type, so Cancel,
 *      X and Esc put the item back as it was when the pop-up opened; Done keeps
 *      the changes. (Nothing is saved to the site until the page's Save.)
 *
 * Safe to run again: an already patched file is left alone. The untouched
 * original is kept next to it (.orig), so a newer version of these fixes is
 * applied to the original, not on top of an older patch. If a Keystatic
 * update changes the code these edits look for, nothing is changed and a
 * warning is printed (installs and deploys still work, the editor just behaves
 * as stock Keystatic); then update the patterns below.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const MARK = "/* mascot-ux-patch v4 */";
const require = createRequire(import.meta.url);
const dist = path.join(path.dirname(require.resolve("@keystatic/core/package.json")), "dist");
const file = path.join(dist, "keystatic-core-ui.js");
// The "Edit item" pop-up lives in a shared chunk whose name has a build hash (index-xxxxxxxx.js).
const itemDialogFile = readdirSync(dist)
  .filter((name) => /^index-[\w-]+\.js$/.test(name))
  .map((name) => path.join(dist, name))
  .find((candidate) => readFileSync(candidate, "utf8").includes("function ArrayEditItemModalContent"));

// Warn before closing or reloading the tab while there are unsaved changes.
const leaveWarning = (hasChanged) =>
  `useEffect(() => { if (!${hasChanged}) return; const warn = event => { event.preventDefault(); event.returnValue = ""; }; window.addEventListener("beforeunload", warn); return () => window.removeEventListener("beforeunload", warn); }, [${hasChanged}]);`;

const edits = [
  {
    name: "collection entry: 'Changes saved' message",
    from: `      const hasUpdated = await parentOnUpdate();
      if (hasUpdated && slug !== itemSlug) {`,
    to: `      const hasUpdated = await parentOnUpdate();
      if (hasUpdated) toastQueue.positive("Changes saved", { timeout: 5000 });
      if (hasUpdated && slug !== itemSlug) {`,
  },
  {
    name: "collection entry: warn before leaving with unsaved changes",
    from: `  const onUpdate = useEventCallback(t6);`,
    to: `  const onUpdate = useEventCallback(t6);
  ${leaveWarning("props.hasChanged")}`,
  },
  {
    name: "collection entry: Save disabled until something changes",
    from: `  if ($[33] !== formID || $[34] !== isLoading || $[35] !== t14) {
    t15 = /*#__PURE__*/jsx(Button, {
      form: formID,
      isDisabled: isLoading,`,
    to: `  if (true) {
    t15 = /*#__PURE__*/jsx(Button, {
      form: formID,
      isDisabled: isLoading || !hasChanged,`,
  },
  {
    name: "new entry: 'Entry created' and back to the list",
    from: `        const slug = getSlugFromState(collectionConfig, props.state);
        router.push(\`\${collectionPath}/item/\${encodeURIComponent(slug)}\`);
        toastQueue.positive("Entry created", {
          timeout: 5000
        });`,
    to: `        router.push(collectionPath);
        toastQueue.positive("Entry created. It is now in the list below.", {
          timeout: 6000
        });`,
  },
  {
    name: "delete entry: 'Entry deleted' message",
    from: `      if (await deleteItem()) {
        push(\`\${props.basePath}/collection/\${encodeURIComponent(collection)}\`);
      }`,
    to: `      if (await deleteItem()) {
        push(\`\${props.basePath}/collection/\${encodeURIComponent(collection)}\`);
        toastQueue.positive("Entry deleted", { timeout: 5000 });
      }`,
  },
  {
    name: "delete prompt: suggest hiding instead",
    from: `      title: "Delete entry",
      tone: "critical",
      cancelLabel: "Cancel",
      primaryActionLabel: "Yes, delete",
      autoFocusButton: "cancel",
      onPrimaryAction: onDelete,
      children: "Are you sure? This action cannot be undone."`,
    to: `      title: "Delete this entry permanently?",
      tone: "critical",
      cancelLabel: "Cancel",
      primaryActionLabel: "Delete permanently",
      autoFocusButton: "cancel",
      onPrimaryAction: onDelete,
      children: "Deleting cannot be undone here. To take it off the website but keep it, press Cancel, untick “Visible on the website” (for jobs: “Accepting applications”) and Save. You can show it again any time."`,
  },
  {
    name: "lists: show Yes/No for switches",
    from: `              if (val == null) {
                val = undefined;
              } else {
                val = val + '';
              }`,
    to: `              if (val == null) {
                val = undefined;
              } else if (typeof val === "boolean") {
                val = val ? "Yes" : "No";
              } else {
                val = val + '';
              }`,
  },
  {
    name: "singleton (Header, Footer, Site settings…): 'Changes saved' message",
    from: `      await props.onUpdate();
    };`,
    to: `      if (await props.onUpdate()) toastQueue.positive("Changes saved", { timeout: 5000 });
    };`,
  },
  {
    name: "singleton: warn before leaving with unsaved changes",
    from: `  const onCreate = t7;`,
    to: `  const onCreate = t7;
  ${leaveWarning("props.hasChanged")}`,
  },
  {
    name: "singleton: Save disabled until something changes",
    from: `  if ($[58] !== t20 || $[59] !== t21) {
    t22 = /*#__PURE__*/jsx(Button, {
      form: "singleton-form",
      isDisabled: t20,`,
    to: `  if (true) {
    t22 = /*#__PURE__*/jsx(Button, {
      form: "singleton-form",
      isDisabled: t20 || !props.hasChanged,`,
  },
];

const itemDialogEdits = [
  {
    name: "edit item pop-up: helper that puts an item back as it was",
    from: `function valueToUpdater(value, schema) {`,
    to: `const __mascotEditSnapshots = new WeakMap();
function __mascotRestoreEditedItem(props) {
  const snapshot = __mascotEditSnapshots.get(props.schema);
  __mascotEditSnapshots.delete(props.schema);
  const element = snapshot && props.elements[snapshot.index];
  if (element) setValueToPreviewProps(snapshot.value, element);
}
function valueToUpdater(value, schema) {`,
  },
  {
    name: "edit item pop-up: remember the item when it opens",
    from: `  if ($[19] === Symbol.for("react.memo_cache_sentinel")) {
    t9 = idx => {
      setModalState({
        state: "edit",`,
    to: `  if (true) {
    t9 = idx => {
      __mascotEditSnapshots.set(props.schema, { index: idx, value: previewPropsToValue(props.elements[idx]) });
      setModalState({
        state: "edit",`,
  },
  {
    name: "edit item pop-up: X and Esc undo the changes",
    from: `  if ($[25] === Symbol.for("react.memo_cache_sentinel")) {
    t12 = () => {
      setModalState({`,
    to: `  if (true) {
    t12 = () => {
      if (modalState.state === "edit") __mascotRestoreEditedItem(props);
      setModalState({`,
  },
  {
    name: "edit item pop-up: Cancel button",
    from: `    if ($[36] !== formId) {
      t17 = /*#__PURE__*/jsx(ButtonGroup, {
        children: /*#__PURE__*/jsx(Button, {
          form: formId,
          prominence: "high",
          type: "submit",
          children: "Done"
        })
      });`,
    to: `    if (true) {
      t17 = /*#__PURE__*/jsxs(ButtonGroup, {
        children: [/*#__PURE__*/jsx(Button, {
          onPress: () => {
            __mascotRestoreEditedItem(props);
            setModalState({ state: "closed" });
          },
          children: "Cancel"
        }), /*#__PURE__*/jsx(Button, {
          form: formId,
          prominence: "high",
          type: "submit",
          children: "Done"
        })]
      });`,
  },
  {
    name: "edit item pop-up: imports for the X button",
    from: `import { Content, Footer, ClearSlots } from '@keystar/ui/slots';`,
    to: `import { Content, Footer, ClearSlots, Header as __MascotHeader } from '@keystar/ui/slots';
import { xIcon as __mascotXIcon } from '@keystar/ui/icon/icons/xIcon';`,
  },
  {
    // Keystatic's own X (isDismissable) hides the Done/Cancel buttons, so the X
    // goes in the dialog's header area instead.
    name: "edit item pop-up: X button",
    from: `      t18 = /*#__PURE__*/jsxs(Dialog, {
        children: [t14, t16, t17]`,
    to: `      t18 = /*#__PURE__*/jsxs(Dialog, {
        children: [t14, /*#__PURE__*/jsx(__MascotHeader, {
          children: /*#__PURE__*/jsx(ActionButton, {
            prominence: "low",
            "aria-label": "Close without keeping changes",
            marginStart: "auto",
            onPress: () => {
              __mascotRestoreEditedItem(props);
              setModalState({ state: "closed" });
            },
            children: /*#__PURE__*/jsx(Icon, { src: __mascotXIcon })
          })
        }), t16, t17]`,
  },
];

/** Applies all of a file's edits or none, keeping Keystatic's original next to it (.orig). */
function patchFile(target, fileEdits, label) {
  if (!target) {
    console.warn(`[patch-keystatic] WARNING: ${label}: file not found in @keystatic/core, skipped.`);
    return;
  }
  const original = `${target}.orig`;
  let source = readFileSync(target, "utf8");
  if (source.includes(MARK)) {
    console.log(`[patch-keystatic] ${label}: already applied`);
    return;
  }
  // Start from Keystatic's own file: an older version of this patch may be applied.
  if (source.includes("mascot-ux-patch") && existsSync(original)) source = readFileSync(original, "utf8");
  else if (!source.includes("mascot-ux-patch")) writeFileSync(original, source);
  // Keep the original line endings whatever this machine uses.
  const eol = source.includes("\r\n") ? "\r\n" : "\n";
  const missing = [];
  for (const edit of fileEdits) {
    const from = edit.from.replace(/\n/g, eol);
    const count = source.split(from).length - 1;
    if (count !== 1) missing.push(`${edit.name} (found ${count}×)`);
    else source = source.replace(from, edit.to.replace(/\n/g, eol));
  }
  if (missing.length) {
    // All or nothing (a half-patched editor would be confusing), and never fail
    // the install: deploys keep working, the editor just behaves as stock Keystatic.
    console.warn(
      `[patch-keystatic] WARNING: ${label}: Keystatic's editor code has changed, so these fixes were NOT applied:\n  - ${missing.join("\n  - ")}\nUpdate scripts/patch-keystatic.mjs for the new @keystatic/core version.`,
    );
    return;
  }
  writeFileSync(target, `${MARK}\n${source}`);
  console.log(`[patch-keystatic] ${label}: applied ${fileEdits.length} fixes`);
}

patchFile(file, edits, "editor pages");
patchFile(itemDialogFile, itemDialogEdits, "edit item pop-up");
