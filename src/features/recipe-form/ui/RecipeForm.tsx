import { Plus } from 'lucide-react';
import { useFormik, getIn } from 'formik';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {
  INGREDIENT_CATEGORIES,
  INGREDIENT_UNITS,
  SERVINGS_UNITS,
  useCreateRecipeMutation,
  useDeleteRecipePhotoMutation,
  useUpdateRecipeMutation,
  useUploadRecipePhotoMutation,
} from '@/entities/recipe';
import type { RecipeDetail } from '@/entities/recipe';
import { selectUser } from '@/entities/session';
import { parseApiError } from '@/shared/api/errors';
import { zodValidate } from '@/shared/lib/zodFormik';
import { Button } from '@/shared/ui/Button';
import { Segmented } from '@/shared/ui/Segmented';
import { Select } from '@/shared/ui/Select';
import { TextArea } from '@/shared/ui/TextArea';
import { TextField } from '@/shared/ui/TextField';
import { useToast } from '@/shared/ui/Toast';
import { linkButton } from '@/shared/ui/linkStyles';
import {
  emptyIngredient,
  emptyRecipeForm,
  emptyStep,
  recipeFormSchema,
  toFormValues,
  toPayload,
} from '../model/schema';
import type { RecipeFormValues } from '../model/schema';
import { AvailabilitySection } from './AvailabilitySection';
import { DurationField } from './DurationField';
import { PhotoField } from './PhotoField';
import { TagsField } from './TagsField';

const card = 'flex flex-col gap-4 rounded-r24 bg-card p-6';
const heading = 'text-2xl font-extrabold text-ink';
const hint = 'text-[13px] text-ink-muted';
const rowButton = 'flex h-9 w-10 shrink-0 items-center justify-center rounded-r12 bg-card text-base font-bold disabled:opacity-40';

interface RecipeFormProps {
  /** The recipe being edited; omit to create a new one. */
  recipe?: RecipeDetail;
  onRequestPremium: () => void;
}

export function RecipeForm({ recipe, onRequestPremium }: RecipeFormProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const user = useSelector(selectUser);
  const [createRecipe] = useCreateRecipeMutation();
  const [updateRecipe] = useUpdateRecipeMutation();
  const [uploadPhoto] = useUploadRecipePhotoMutation();
  const [deletePhoto] = useDeleteRecipePhotoMutation();

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoRemoved, setPhotoRemoved] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const formik = useFormik<RecipeFormValues>({
    initialValues: recipe ? toFormValues(recipe) : emptyRecipeForm(),
    validate: zodValidate(recipeFormSchema, t),
    onSubmit: async (values) => {
      setFormError(null);
      try {
        const payload = toPayload(values);
        const saved = recipe
          ? await updateRecipe({ id: recipe.id, body: payload }).unwrap()
          : await createRecipe(payload).unwrap();

        // The photo has its own endpoint; a failed upload must not lose the saved recipe.
        try {
          if (photoFile) await uploadPhoto({ id: saved.id, file: photoFile }).unwrap();
          else if (recipe && photoRemoved && recipe.photoUrl) await deletePhoto(saved.id).unwrap();
        } catch {
          navigate(`/recipes/${saved.id}`, { replace: true, state: { photoFailed: true } });
          return;
        }
        toast(t('editor.savedToast'));
        navigate(`/recipes/${saved.id}`, { replace: true });
      } catch (err) {
        const { code } = parseApiError(err);
        setFormError(t([`errors.${code}`, 'errors.UNKNOWN']));
      }
    },
  });

  const { values, setFieldValue } = formik;
  const show = (path: string) =>
    formik.submitCount > 0 || getIn(formik.touched, path) ? (getIn(formik.errors, path) as string | undefined) : undefined;
  const field = (name: string) => ({ ...formik.getFieldProps(name), error: show(name) });
  const groupError = (name: 'ingredients' | 'steps' | 'tags') => {
    const e = formik.errors[name];
    return typeof e === 'string' && formik.submitCount > 0 ? e : undefined;
  };

  // ---- step reordering: drag the ≡ handle, or focus it and press ↑ / ↓ ----
  const dragFrom = useRef<number | null>(null);
  const handles = useRef<(HTMLButtonElement | null)[]>([]);
  const moveStep = (from: number, to: number) => {
    if (to < 0 || to >= values.steps.length || from === to) return;
    const next = [...values.steps];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item!);
    void setFieldValue('steps', next);
  };

  const dirty = formik.dirty || photoFile !== null || photoRemoved;
  const title = values.title.trim() || t('editor.untitled');
  const cancelTo = recipe ? `/recipes/${recipe.id}` : '/recipes';

  const actions = (
    <div className="flex gap-3">
      <Link to={cancelTo} className={`${linkButton.secondary} flex-1`}>{t('common.cancel')}</Link>
      <Button type="submit" className="flex-1" loading={formik.isSubmitting}>{t('common.save')}</Button>
    </div>
  );

  return (
    <form onSubmit={formik.handleSubmit} noValidate className="flex flex-col">
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_336px]">
        {/* ---------------- form column ---------------- */}
        <div className="flex min-w-0 flex-col gap-6">
          <section className={card} aria-labelledby="sec-basics">
            <h2 id="sec-basics" className={heading}>{t('editor.basics')}</h2>
            <PhotoField
              existingUrl={recipe?.photoUrl ?? null}
              file={photoFile}
              removed={photoRemoved}
              onPick={(f) => { setPhotoFile(f); setPhotoRemoved(false); }}
              onRemove={() => { setPhotoFile(null); setPhotoRemoved(true); }}
            />
            <TextField label={t('editor.title')} placeholder={t('editor.titlePlaceholder')} maxLength={120} {...field('title')} />
            <TextArea label={t('editor.description')} placeholder={t('editor.descriptionPlaceholder')} maxLength={1000} {...field('description')} />
            <div className="grid gap-4 sm:grid-cols-2">
              <DurationField
                label={t('editor.prepTime')}
                placeholder={t('editor.durationPlaceholder')}
                value={values.prepTimeMinutes}
                onChange={(m) => void setFieldValue('prepTimeMinutes', m)}
                error={show('prepTimeMinutes')}
              />
              <TextField label={t('editor.servings')} inputMode="numeric" {...field('servings')} />
              <DurationField
                label={t('editor.restTime')}
                placeholder={t('editor.durationPlaceholder')}
                value={values.restTimeMinutes}
                onChange={(m) => void setFieldValue('restTimeMinutes', m)}
                error={show('restTimeMinutes')}
              />
              <Select label={t('editor.servingsUnit')} {...formik.getFieldProps('servingsUnit')}>
                {SERVINGS_UNITS.map((u) => (
                  <option key={u} value={u}>{t(`editor.servingsUnits.${u}`)}</option>
                ))}
              </Select>
            </div>
            <TagsField
              label={t('editor.tags')}
              hint={t('editor.tagsHint')}
              placeholder={t('editor.tagsPlaceholder')}
              value={values.tags}
              onChange={(tags) => void setFieldValue('tags', tags)}
              error={groupError('tags')}
            />
          </section>

          <section className={card} aria-labelledby="sec-ingredients">
            <div className="flex flex-col gap-1">
              <h2 id="sec-ingredients" className={heading}>{t('editor.ingredientsTitle', { count: values.ingredients.length })}</h2>
              <p className={hint}>{t('editor.ingredientsHint')}</p>
            </div>
            <ul className="flex flex-col gap-4">
              {values.ingredients.map((_, i) => (
                <li key={i} className="flex flex-wrap items-start gap-3">
                  <div className="min-w-[180px] flex-1">
                    <TextField label={t('editor.ingredientName')} maxLength={120} {...field(`ingredients.${i}.name`)} />
                  </div>
                  <div className="w-24">
                    <TextField label={t('editor.quantity')} inputMode="decimal" {...field(`ingredients.${i}.quantity`)} />
                  </div>
                  <div className="w-28">
                    <Select label={t('editor.unit')} {...formik.getFieldProps(`ingredients.${i}.unit`)}>
                      {INGREDIENT_UNITS.map((u) => (
                        <option key={u} value={u}>{t(`units.${u}`)}</option>
                      ))}
                    </Select>
                  </div>
                  <div className="w-32">
                    <Select label={t('editor.category')} {...formik.getFieldProps(`ingredients.${i}.category`)}>
                      {INGREDIENT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{t(`categories.${c}`)}</option>
                      ))}
                    </Select>
                  </div>
                  <button
                    type="button"
                    aria-label={t('editor.removeIngredient')}
                    title={t('editor.removeIngredient')}
                    disabled={values.ingredients.length === 1}
                    onClick={() => void setFieldValue('ingredients', values.ingredients.filter((_x, k) => k !== i))}
                    className="mt-7 flex size-12 shrink-0 items-center justify-center rounded-r12 bg-warm text-base font-bold text-danger hover:bg-accent-tint disabled:opacity-40"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
            {groupError('ingredients') && <p role="alert" className="text-[13px] text-danger">{groupError('ingredients')}</p>}
            <Button
              type="button"
              variant="secondary"
              className="self-start"
              disabled={values.ingredients.length >= 100}
              onClick={() => void setFieldValue('ingredients', [...values.ingredients, emptyIngredient()])}
            >
              <Plus size={18} aria-hidden />
              {t('editor.addIngredient')}
            </Button>
          </section>

          <section className={card} aria-labelledby="sec-steps">
            <div className="flex flex-col gap-1">
              <h2 id="sec-steps" className={heading}>{t('editor.stepsTitle')}</h2>
              <p className={hint}>{t('editor.stepsHint')}</p>
            </div>
            <ol className="flex flex-col gap-4">
              {values.steps.map((_, i) => (
                <li
                  key={i}
                  className="flex flex-col gap-2 rounded-r16 bg-warm p-4"
                  onDragOver={(e) => {
                    if (dragFrom.current === null) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const from = dragFrom.current;
                    dragFrom.current = null;
                    if (from !== null) moveStep(from, i);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[18px] leading-normal text-ink">{t('editor.stepN', { n: i + 1 })}</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        ref={(el) => { handles.current[i] = el; }}
                        draggable
                        aria-label={t('editor.dragStep')}
                        title={t('editor.dragStep')}
                        onDragStart={(e) => {
                          dragFrom.current = i;
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/plain', String(i));
                          const li = e.currentTarget.closest('li');
                          if (li) e.dataTransfer.setDragImage(li, 24, 24);
                        }}
                        onDragEnd={() => { dragFrom.current = null; }}
                        onKeyDown={(e) => {
                          const to = e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : null;
                          if (to === null) return;
                          e.preventDefault();
                          moveStep(i, to);
                          setTimeout(() => handles.current[to]?.focus(), 0);
                        }}
                        className={`${rowButton} cursor-grab text-ink active:cursor-grabbing`}
                      >
                        ≡
                      </button>
                      <button
                        type="button"
                        aria-label={t('editor.removeStep')}
                        title={t('editor.removeStep')}
                        disabled={values.steps.length === 1}
                        onClick={() => void setFieldValue('steps', values.steps.filter((_x, k) => k !== i))}
                        className={`${rowButton} text-danger hover:bg-accent-tint`}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                  <TextArea
                    label={t('editor.stepInstruction')}
                    maxLength={2000}
                    tone="card"
                    {...field(`steps.${i}.instruction`)}
                  />
                </li>
              ))}
            </ol>
            {groupError('steps') && <p role="alert" className="text-[13px] text-danger">{groupError('steps')}</p>}
            <Button
              type="button"
              variant="secondary"
              className="self-start"
              disabled={values.steps.length >= 100}
              onClick={() => void setFieldValue('steps', [...values.steps, emptyStep()])}
            >
              <Plus size={18} aria-hidden />
              {t('editor.addStep')}
            </Button>
          </section>

          <AvailabilitySection
            recipe={recipe}
            isPremium={!!user?.isPremium}
            publish={values.isPublished}
            onPublishChange={(publish) => void setFieldValue('isPublished', publish)}
            tags={values.tags}
            onTagsChange={(tags) => void setFieldValue('tags', tags)}
            onRequestPremium={onRequestPremium}
          />
        </div>

        {/* ---------------- storage + save column ---------------- */}
        <aside className="flex flex-col gap-6 lg:sticky lg:top-6">
          <section className={card} aria-labelledby="sec-storage">
            <h2 id="sec-storage" className={heading}>{t('editor.storage')}</h2>
            <Segmented
              label={t('editor.storage')}
              value={values.storageMode}
              options={[
                { value: 'local', label: t('recipe.storage.local') },
                { value: 'cloud', label: t('recipe.storage.cloud') },
              ]}
              onChange={(mode) => void setFieldValue('storageMode', mode)}
            />
            <p className="text-base text-ink">{t(`editor.storageSelected.${values.storageMode}`)}</p>
            <p className={hint}>{t('editor.storageNote')}</p>
          </section>

          {user && (
            <p className={hint}>
              {t(user.isPremium ? 'editor.accountPremium' : 'editor.account', { name: user.name })}
            </p>
          )}

          <section className={`${card} hidden lg:flex`}>
            <p className={hint}>{t('editor.saveHint')}</p>
            {actions}
          </section>
        </aside>
      </div>

      {/* ---------------- footer ---------------- */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-6">
        <p className={hint} aria-live="polite">
          {t(dirty ? 'editor.statusDirty' : 'editor.statusClean', { title })}
        </p>
        <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
          {formError && <p role="alert" className="text-[13px] text-danger sm:mr-2">{formError}</p>}
          {actions}
        </div>
      </div>
    </form>
  );
}
