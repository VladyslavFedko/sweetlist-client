import { ArrowDown, ArrowUp, Cloud, HardDrive, Plus, Trash2 } from 'lucide-react';
import { useFormik, getIn } from 'formik';
import { useState } from 'react';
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
import { Select } from '@/shared/ui/Select';
import { TextArea } from '@/shared/ui/TextArea';
import { TextField } from '@/shared/ui/TextField';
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
import { DurationField } from './DurationField';
import { PhotoField } from './PhotoField';
import { TagsField } from './TagsField';

const card = 'flex flex-col gap-4 rounded-r24 bg-card p-6 shadow-card';
const iconBtn = 'rounded-r8 p-2 text-ink-muted hover:bg-warm hover:text-ink disabled:opacity-40';

export function RecipeForm({ recipe }: { recipe?: RecipeDetail }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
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
    validateOnMount: false,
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
        navigate(`/recipes/${saved.id}`, { replace: true });
      } catch (err) {
        const { code } = parseApiError(err);
        setFormError(t([`errors.${code}`, 'errors.UNKNOWN']));
      }
    },
  });

  const { values, setFieldValue } = formik;
  const show = (path: string) => (formik.submitCount > 0 || getIn(formik.touched, path) ? (getIn(formik.errors, path) as string | undefined) : undefined);
  const field = (name: string) => ({ ...formik.getFieldProps(name), error: show(name) });
  const groupError = (name: 'ingredients' | 'steps' | 'tags') => {
    const e = formik.errors[name];
    return typeof e === 'string' && formik.submitCount > 0 ? e : undefined;
  };

  const move = (index: number, dir: -1 | 1) => {
    const next = [...values.steps];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target]!, next[index]!];
    void setFieldValue('steps', next);
  };

  const premium = !!user?.isPremium;

  return (
    <form onSubmit={formik.handleSubmit} noValidate className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* ---------- left: about ---------- */}
        <div className="flex flex-col gap-6">
          <section className={card} aria-labelledby="sec-basics">
            <h2 id="sec-basics" className="text-2xl font-extrabold text-ink">{t('editor.basics')}</h2>
            <TextField label={t('editor.title')} placeholder={t('editor.titlePlaceholder')} maxLength={120} {...field('title')} />
            <TextArea label={t('editor.description')} placeholder={t('editor.descriptionPlaceholder')} maxLength={1000} {...field('description')} />
            <div className="grid gap-4 sm:grid-cols-2">
              <DurationField label={t('editor.prepTime')} value={values.prepTimeMinutes} onChange={(m) => void setFieldValue('prepTimeMinutes', m)} error={show('prepTimeMinutes')} />
              <DurationField label={t('editor.restTime')} value={values.restTimeMinutes} onChange={(m) => void setFieldValue('restTimeMinutes', m)} error={show('restTimeMinutes')} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <TextField label={t('editor.servings')} inputMode="numeric" {...field('servings')} />
              <Select label={t('editor.servingsUnit')} {...formik.getFieldProps('servingsUnit')}>
                {SERVINGS_UNITS.map((u) => (
                  <option key={u} value={u}>{t(`editor.servingsUnits.${u}`)}</option>
                ))}
              </Select>
            </div>
            <TagsField value={values.tags} onChange={(tags) => void setFieldValue('tags', tags)} error={groupError('tags')} />
          </section>

          <section className={card} aria-labelledby="sec-photo">
            <h2 id="sec-photo" className="sr-only">{t('editor.photo')}</h2>
            <PhotoField
              existingUrl={recipe?.photoUrl ?? null}
              file={photoFile}
              removed={photoRemoved}
              onPick={(f) => { setPhotoFile(f); setPhotoRemoved(false); }}
              onRemove={() => { setPhotoFile(null); setPhotoRemoved(true); }}
            />
          </section>

          <section className={card} aria-labelledby="sec-storage">
            <h2 id="sec-storage" className="text-2xl font-extrabold text-ink">{t('editor.storage')}</h2>
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-labelledby="sec-storage">
              {(['cloud', 'local'] as const).map((mode) => {
                const Icon = mode === 'cloud' ? Cloud : HardDrive;
                const active = values.storageMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => void setFieldValue('storageMode', mode)}
                    className={[
                      'flex flex-col items-start gap-1 rounded-r16 p-4 text-left',
                      active ? 'border-[1.5px] border-accent bg-accent-tint' : 'border border-line bg-warm hover:bg-accent-tint',
                    ].join(' ')}
                  >
                    <Icon size={20} className="text-accent" aria-hidden />
                    <span className="text-base font-bold text-ink">{t(`recipe.storage.${mode}`)}</span>
                    <span className="text-[13px] text-ink-muted">{t(`editor.storageHint.${mode}`)}</span>
                  </button>
                );
              })}
            </div>
            <label className={`flex items-start gap-3 ${premium ? '' : 'opacity-60'}`}>
              <input
                type="checkbox"
                className="mt-1 size-4 accent-[var(--accent-primary)]"
                disabled={!premium}
                checked={values.isPublished}
                onChange={(e) => void setFieldValue('isPublished', e.target.checked)}
              />
              <span className="flex flex-col">
                <span className="text-base font-bold text-ink">{t('editor.publish')}</span>
                <span className="text-[13px] text-ink-muted">{premium ? t('editor.publishHint') : t('editor.publishPremium')}</span>
              </span>
            </label>
          </section>
        </div>

        {/* ---------- right: ingredients + steps ---------- */}
        <div className="flex flex-col gap-6">
          <section className={card} aria-labelledby="sec-ingredients">
            <h2 id="sec-ingredients" className="text-2xl font-extrabold text-ink">{t('editor.ingredients')}</h2>
            <ul className="flex flex-col gap-4">
              {values.ingredients.map((_, i) => (
                <li key={i} className="flex flex-col gap-3 rounded-r16 border border-line p-3 sm:p-4">
                  <div className="flex items-start gap-2">
                    <div className="flex-1">
                      <TextField label={t('editor.ingredientName')} maxLength={120} {...field(`ingredients.${i}.name`)} />
                    </div>
                    <button
                      type="button"
                      className={`${iconBtn} mt-7`}
                      aria-label={t('editor.removeIngredient')}
                      disabled={values.ingredients.length === 1}
                      onClick={() => void setFieldValue('ingredients', values.ingredients.filter((_x, k) => k !== i))}
                    >
                      <Trash2 size={18} aria-hidden />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <TextField label={t('editor.quantity')} inputMode="decimal" {...field(`ingredients.${i}.quantity`)} />
                    <Select label={t('editor.unit')} {...formik.getFieldProps(`ingredients.${i}.unit`)}>
                      {INGREDIENT_UNITS.map((u) => (
                        <option key={u} value={u}>{t(`units.${u}`)}</option>
                      ))}
                    </Select>
                    <Select label={t('editor.category')} {...formik.getFieldProps(`ingredients.${i}.category`)}>
                      {INGREDIENT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{t(`categories.${c}`)}</option>
                      ))}
                    </Select>
                  </div>
                </li>
              ))}
            </ul>
            {groupError('ingredients') && <p role="alert" className="text-[13px] text-danger">{groupError('ingredients')}</p>}
            <Button type="button" variant="secondary" onClick={() => void setFieldValue('ingredients', [...values.ingredients, emptyIngredient()])} disabled={values.ingredients.length >= 100}>
              <Plus size={18} aria-hidden />
              {t('editor.addIngredient')}
            </Button>
          </section>

          <section className={card} aria-labelledby="sec-steps">
            <h2 id="sec-steps" className="text-2xl font-extrabold text-ink">{t('editor.steps')}</h2>
            <ol className="flex flex-col gap-4">
              {values.steps.map((_, i) => (
                <li key={i} className="flex flex-col gap-3 rounded-r16 border border-line p-3 sm:p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex size-8 items-center justify-center rounded-full bg-accent-tint text-[13px] font-extrabold text-ink">{i + 1}</span>
                    <div className="flex items-center">
                      <button type="button" className={iconBtn} aria-label={t('editor.moveUp')} disabled={i === 0} onClick={() => move(i, -1)}>
                        <ArrowUp size={18} aria-hidden />
                      </button>
                      <button type="button" className={iconBtn} aria-label={t('editor.moveDown')} disabled={i === values.steps.length - 1} onClick={() => move(i, 1)}>
                        <ArrowDown size={18} aria-hidden />
                      </button>
                      <button
                        type="button"
                        className={iconBtn}
                        aria-label={t('editor.removeStep')}
                        disabled={values.steps.length === 1}
                        onClick={() => void setFieldValue('steps', values.steps.filter((_x, k) => k !== i))}
                      >
                        <Trash2 size={18} aria-hidden />
                      </button>
                    </div>
                  </div>
                  <TextField label={t('editor.stepTitle')} maxLength={120} {...field(`steps.${i}.title`)} />
                  <TextArea label={t('editor.stepInstruction')} maxLength={2000} {...field(`steps.${i}.instruction`)} />
                </li>
              ))}
            </ol>
            {groupError('steps') && <p role="alert" className="text-[13px] text-danger">{groupError('steps')}</p>}
            <Button type="button" variant="secondary" onClick={() => void setFieldValue('steps', [...values.steps, emptyStep()])} disabled={values.steps.length >= 100}>
              <Plus size={18} aria-hidden />
              {t('editor.addStep')}
            </Button>
          </section>
        </div>
      </div>

      {/* ---------- footer ---------- */}
      <div className="sticky bottom-20 z-10 flex flex-wrap items-center justify-end gap-3 rounded-r24 bg-card p-4 shadow-dock lg:bottom-4">
        {formError && <p role="alert" className="mr-auto text-[13px] text-danger">{formError}</p>}
        <Link to={recipe ? `/recipes/${recipe.id}` : '/recipes'} className={linkButton.secondary}>
          {t('common.cancel')}
        </Link>
        <Button type="submit" loading={formik.isSubmitting}>
          {recipe ? t('editor.saveChanges') : t('editor.saveRecipe')}
        </Button>
      </div>
    </form>
  );
}
