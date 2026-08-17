import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import {
  apiFetch,
  computeFullName,
  emptyPersonForm,
  getDisplayName,
  type FamilyTreeNode,
  type Person,
  type PersonForm,
} from "../../lib/family-tree-api";

type ConfirmState = {
  title: string;
  summary: string;
  details: string;
  onConfirm: () => Promise<void>;
};

type EditorState =
  | { mode: "edit"; person: Person; form: PersonForm }
  | { mode: "branch"; person: Person; relationType: "parent" | "spouse" | "child"; form: PersonForm };

export function FamilyTreePage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rootPersons, setRootPersons] = useState<Person[]>([]);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [tree, setTree] = useState<FamilyTreeNode | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  const selectedPerson = useMemo(() => tree?.person ?? null, [tree]);

  const loadRoots = async () => {
    setLoading(true);
    setError(null);

    try {
      const roots = await apiFetch<Person[]>("/people/family-trees/roots");
      setRootPersons(roots);

      if (roots.length > 0) {
        await zoomIntoPerson(roots[0].id, false);
      } else {
        setTree(null);
        setSelectedPersonId(null);
      }
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to load family tree.");
    } finally {
      setLoading(false);
    }
  };

  const zoomIntoPerson = async (personId: string, addToHistory: boolean) => {
    if (addToHistory && selectedPersonId && selectedPersonId !== personId) {
      setHistory((prev) => [...prev, selectedPersonId]);
    }

    setSelectedPersonId(personId);
    setLoading(true);
    setError(null);

    try {
      const nextTree = await apiFetch<FamilyTreeNode>(`/people/${personId}/family-tree`);
      setTree(nextTree);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to load this family branch.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRoots();
  }, []);

  const goBack = async () => {
    if (history.length === 0 || !selectedPersonId) return;

    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    await zoomIntoPerson(previous, false);
  };

  const openEditDialog = (person: Person) => {
    setEditor({
      mode: "edit",
      person,
      form: {
        name: person.name ?? "",
        firstName: person.firstName ?? "",
        surname: person.surname ?? "",
      },
    });
  };

  const openBranchDialog = (person: Person, relationType: "parent" | "spouse" | "child") => {
    setEditor({
      mode: "branch",
      person,
      relationType,
      form: emptyPersonForm(),
    });
  };

  const confirmAndSave = async () => {
    if (!editor) return;

    const summary =
      editor.mode === "edit"
        ? `Update ${getDisplayName(editor.person)} to ${computeFullName(editor.form)}.`
        : `Create a ${editor.relationType} record for ${getDisplayName(editor.person)}.`;

    const details =
      editor.mode === "edit"
        ? `Name: ${computeFullName(editor.form)}\nFirst name: ${editor.form.firstName || "-"}\nSurname: ${editor.form.surname || "-"}`
        : `New person: ${computeFullName(editor.form)}\nRelationship: ${editor.relationType}`;

    setConfirmState({
      title: editor.mode === "edit" ? "Validate person update" : "Validate new branch",
      summary,
      details,
      onConfirm: async () => {
        if (editor.mode === "edit") {
          await apiFetch(`/people/${editor.person.id}`, {
            method: "PATCH",
            body: JSON.stringify({
              name: computeFullName(editor.form),
              firstName: editor.form.firstName.trim(),
              surname: editor.form.surname.trim(),
            }),
          });
          await zoomIntoPerson(editor.person.id, false);
          return;
        }

        const createdPerson = await apiFetch<Person>("/people", {
          method: "POST",
          body: JSON.stringify({
            name: computeFullName(editor.form),
            firstName: editor.form.firstName.trim(),
            surname: editor.form.surname.trim(),
          }),
        });

        const relationshipKind = editor.relationType === "child" || editor.relationType === "parent" ? "parent" : "spouse";
        const fromPersonId =
          editor.relationType === "child"
            ? editor.person.id
            : editor.relationType === "parent"
              ? createdPerson.id
              : editor.person.id;

        const toPersonId =
          editor.relationType === "child"
            ? createdPerson.id
            : editor.relationType === "parent"
              ? editor.person.id
              : createdPerson.id;

        await apiFetch(`/people/${editor.person.id}/relationships`, {
          method: "POST",
          body: JSON.stringify({
            fromPersonId,
            toPersonId,
            kind: relationshipKind,
          }),
        });

        await zoomIntoPerson(editor.person.id, false);
      },
    });
  };

  const confirmAction = async () => {
    if (!confirmState) return;
    setConfirmState(null);
    try {
      await confirmState.onConfirm();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "The save could not be completed.");
    }
  };

  return (
    <section className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-xl">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-heritage-clay">Tenant view</p>
            <h2 className="mt-2 text-3xl font-semibold text-heritage-deep">Family tree explorer</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => void loadRoots()} variant="secondary">Refresh data</Button>
            <Button type="button" onClick={() => void goBack()} disabled={history.length === 0}>Back</Button>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading && !tree ? (
        <div className="rounded-2xl border border-slate-200 bg-white/80 p-8 text-slate-600 shadow-sm">Loading family data…</div>
      ) : null}

      {!loading && rootPersons.length === 0 && !tree ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-8 text-slate-600 shadow-sm">
          No people have been linked for this tenant yet.
        </div>
      ) : null}

      {tree && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Current focus</p>
                <h3 className="mt-2 text-3xl font-semibold text-heritage-deep">{getDisplayName(tree.person)}</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {rootPersons.length > 0 && (
                  <Button type="button" variant="secondary" onClick={() => void zoomIntoPerson(rootPersons[0].id, false)}>
                    Return to root
                  </Button>
                )}
                {selectedPerson && (
                  <>
                    <Button type="button" variant="secondary" onClick={() => openEditDialog(selectedPerson)}>Edit</Button>
                    <Button type="button" onClick={() => openBranchDialog(selectedPerson, "parent")}>Add parent</Button>
                    <Button type="button" onClick={() => openBranchDialog(selectedPerson, "spouse")}>Add spouse</Button>
                    <Button type="button" onClick={() => openBranchDialog(selectedPerson, "child")}>Add child</Button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6 lg:flex-row">
            <TreeColumn title="Parents" icon="👨‍👩‍👧‍👦">
              {tree.parents && tree.parents.length > 0 ? (
                tree.parents.map((parentTree) => (
                  <PersonCard
                    key={parentTree.person.id}
                    person={parentTree.person}
                    selected={parentTree.person.id === selectedPersonId}
                    onSelect={() => void zoomIntoPerson(parentTree.person.id, true)}
                    onEdit={() => openEditDialog(parentTree.person)}
                    onAddParent={() => openBranchDialog(parentTree.person, "parent")}
                    onAddSpouse={() => openBranchDialog(parentTree.person, "spouse")}
                    onAddChild={() => openBranchDialog(parentTree.person, "child")}
                  />
                ))
              ) : (
                <EmptyState text="No parents linked" />
              )}
            </TreeColumn>

            <TreeColumn title="Spouse" icon="💍">
              {tree.spouse ? (
                <PersonCard
                  person={tree.spouse}
                  selected={tree.spouse.id === selectedPersonId}
                  onSelect={() => void zoomIntoPerson(tree.spouse!.id, true)}
                  onEdit={() => openEditDialog(tree.spouse!)}
                  onAddParent={() => openBranchDialog(tree.spouse!, "parent")}
                  onAddSpouse={() => openBranchDialog(tree.spouse!, "spouse")}
                  onAddChild={() => openBranchDialog(tree.spouse!, "child")}
                />
              ) : (
                <EmptyState text="No spouse linked" />
              )}
            </TreeColumn>

            <TreeColumn title="Children" icon="🧒">
              {tree.children && tree.children.length > 0 ? (
                tree.children.map((childTree) => (
                  <PersonCard
                    key={childTree.person.id}
                    person={childTree.person}
                    selected={childTree.person.id === selectedPersonId}
                    onSelect={() => void zoomIntoPerson(childTree.person.id, true)}
                    onEdit={() => openEditDialog(childTree.person)}
                    onAddParent={() => openBranchDialog(childTree.person, "parent")}
                    onAddSpouse={() => openBranchDialog(childTree.person, "spouse")}
                    onAddChild={() => openBranchDialog(childTree.person, "child")}
                  />
                ))
              ) : (
                <EmptyState text="No children linked" />
              )}
            </TreeColumn>
          </div>
        </div>
      )}

      {editor && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-heritage-clay">
                  {editor.mode === "edit" ? "Edit person" : `Add ${editor.relationType}`}
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-heritage-deep">
                  {editor.mode === "edit" ? getDisplayName(editor.person) : `New ${editor.relationType} for ${getDisplayName(editor.person)}`}
                </h3>
              </div>
              <button type="button" onClick={() => setEditor(null)} className="text-sm text-slate-500">Close</button>
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-medium text-slate-700">
                Full name
                <input
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none ring-0 transition focus:border-heritage-deep"
                  value={editor.form.name}
                  onChange={(event) => setEditor({ ...editor, form: { ...editor.form, name: event.target.value } })}
                  placeholder="Optional full display name"
                />
              </label>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="block text-sm font-medium text-slate-700">
                  First name
                  <input
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none transition focus:border-heritage-deep"
                    value={editor.form.firstName}
                    onChange={(event) => setEditor({ ...editor, form: { ...editor.form, firstName: event.target.value } })}
                    placeholder="First name"
                  />
                </label>

                <label className="block text-sm font-medium text-slate-700">
                  Surname
                  <input
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none transition focus:border-heritage-deep"
                    value={editor.form.surname}
                    onChange={(event) => setEditor({ ...editor, form: { ...editor.form, surname: event.target.value } })}
                    placeholder="Surname"
                  />
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button type="button" variant="secondary" onClick={() => setEditor(null)}>Cancel</Button>
              <Button type="button" onClick={() => {
                setEditor(null);
                void confirmAndSave();
              }}>Save changes</Button>
            </div>
          </div>
        </div>
      )}

      {confirmState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <p className="text-xs uppercase tracking-[0.25em] text-heritage-clay">Validation</p>
            <h3 className="mt-3 text-2xl font-semibold text-heritage-deep">{confirmState.title}</h3>
            <p className="mt-3 text-slate-700">{confirmState.summary}</p>
            <pre className="mt-4 whitespace-pre-wrap rounded-2xl bg-slate-100 p-4 text-sm text-slate-700">{confirmState.details}</pre>
            <div className="mt-6 flex justify-end gap-3">
              <Button type="button" variant="secondary" onClick={() => setConfirmState(null)}>Cancel</Button>
              <Button type="button" onClick={() => void confirmAction()}>Confirm save</Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function TreeColumn({ title, icon, children }: { title: string; icon: string; children: ReactNode }) {
  return (
    <div className="flex-1 rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-lg">
      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">
        {icon} {title}
      </p>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-3 py-5 text-sm text-slate-500">{text}</div>;
}

function PersonCard({
  person,
  selected,
  onSelect,
  onEdit,
  onAddParent,
  onAddSpouse,
  onAddChild,
}: {
  person: Person;
  selected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onAddParent: () => void;
  onAddSpouse: () => void;
  onAddChild: () => void;
}) {
  return (
    <div
      className={[
        "rounded-2xl border p-3 shadow-sm transition",
        selected ? "border-heritage-deep bg-heritage-parchment" : "border-slate-200 bg-white",
      ].join(" ")}
    >
      <button type="button" onClick={onSelect} className="w-full text-left">
        <p className="text-lg font-semibold text-heritage-deep">{getDisplayName(person)}</p>
        <p className="mt-1 text-sm text-slate-500">{person.firstName || ""} {person.surname || ""}</p>
      </button>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={onEdit} className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">Edit</button>
        <button type="button" onClick={onAddParent} className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">Parent</button>
        <button type="button" onClick={onAddSpouse} className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">Spouse</button>
        <button type="button" onClick={onAddChild} className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">Child</button>
      </div>
    </div>
  );
}
