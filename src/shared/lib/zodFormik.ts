import type { TFunction } from 'i18next';
import type { ZodTypeAny } from 'zod';

type Tree = Record<string, unknown>;

function setIn(target: Tree, path: (string | number)[], value: string) {
  let node: Tree | unknown[] = target;
  path.forEach((key, i) => {
    const last = i === path.length - 1;
    const container = node as Record<string | number, unknown>;
    if (last) {
      if (container[key] === undefined) container[key] = value;
      return;
    }
    if (container[key] === undefined) container[key] = typeof path[i + 1] === 'number' ? [] : {};
    node = container[key] as Tree | unknown[];
  });
}

/**
 * Formik `validate` adapter. Schema messages are i18n keys, so errors are translated
 * at validation time and follow the current language. Nested paths (`ingredients.0.name`)
 * produce nested error objects, which is the shape Formik expects for field arrays.
 */
export function zodValidate<S extends ZodTypeAny>(schema: S, t: TFunction) {
  return (values: unknown): Record<string, unknown> => {
    const result = schema.safeParse(values);
    if (result.success) return {};
    const errors: Tree = {};
    for (const issue of result.error.issues) {
      if (issue.path.length) setIn(errors, issue.path, t(issue.message));
    }
    return errors;
  };
}
