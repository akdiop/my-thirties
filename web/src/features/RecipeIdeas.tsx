import { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { dishIcon } from '../ui/ColorTile';
import { Glyph, type Tint } from '../ui/Glyph';
import type { Entry, EntryInput } from '../lib/cloud';
import { HiddenNote, HideButton, useHidden } from '../lib/hidden';
import { PERSONALIZED_RECIPES } from '../recipes/recipeIndex';
import type { CuratedCategory } from '../recipes/types';
import { CULINARY_STYLES, culinaryStyleLabel, recipeStyle, type CulinaryStyle } from '../recipes/recipeStyles';
import { SectionLabel } from '../ui/kit';

const categories: { id: CuratedCategory; label: string }[] = [
  { id: 'petit-dejeuner', label: 'Petit-déjeuner' },
  { id: 'dejeuner', label: 'Déjeuner' },
  { id: 'diner', label: 'Dîner' },
  { id: 'casse-croute', label: 'Casse-croûte' },
  { id: 'smoothie', label: 'Smoothie' },
  { id: 'shot', label: 'Shot' },
  { id: 'boulangerie', label: 'Boulangerie maison' },
  { id: 'dessert', label: 'Desserts' },
  { id: 'base-maison', label: 'Bases et sauces' },
  { id: 'quiches', label: 'Quiches et mini-quiches' },
  { id: 'poulet', label: 'Cuisses de poulet' },
  { id: 'automne', label: 'Recettes d’automne' },
];
const PAGE_SIZE = 12;
const TIMES = [{ value: 'toutes', label: 'Tout' }, { value: '15', label: '15 min' }, { value: '30', label: '30 min' }, { value: '60', label: '1 h' }];
const ROW_TINTS: Tint[] = ['sauge', 'rose', 'or', 'lilas'];

const SLOTS = ['Petit-déjeuner', 'Déjeuner', 'Dîner', 'Collation'];
const defaultSlot = (c: CuratedCategory) => c === 'petit-dejeuner' || c === 'smoothie' ? 'Petit-déjeuner' : c === 'diner' ? 'Dîner' : ['dejeuner', 'quiches', 'poulet', 'automne'].includes(c) ? 'Déjeuner' : 'Collation';

export function RecipeIdeas({ entries, onCreate }: { entries: Entry[]; onCreate: (input: EntryInput) => Promise<void> }) {
  const [category, setCategory] = useState<CuratedCategory>('petit-dejeuner');
  const [search, setSearch] = useState('');
  const [style, setStyle] = useState<CulinaryStyle>('toutes');
  const [maxMinutes, setMaxMinutes] = useState('toutes');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const hidden = useHidden().ids;
  const filtered = useMemo(() => PERSONALIZED_RECIPES.filter((r) => !hidden.has('recipe:' + r.id) &&
    r.category === category && (style === 'toutes' || recipeStyle(r) === style) &&
    (maxMinutes === 'toutes' || r.prepMin + r.cookMin <= Number(maxMinutes)) &&
    (r.title + ' ' + r.ingredients).toLocaleLowerCase('fr').includes(search.trim().toLocaleLowerCase('fr'))
  ), [category, search, style, maxMinutes, hidden]);
  const visible = filtered.slice(0, page * PAGE_SIZE);
  const existing = new Set(entries.filter((e) => e.kind === 'recipe').map((e) => String(e.data.libraryId ?? '')));
  const [planning, setPlanning] = useState('');
  const [planDay, setPlanDay] = useState(() => new Date().toLocaleDateString('en-CA'));
  const [planSlot, setPlanSlot] = useState(defaultSlot(category));
  /** Planifie la recette : le repas garde ses ingrédients, la liste de courses de la semaine se met à jour. */
  const plan = async (recipe: (typeof PERSONALIZED_RECIPES)[number]) => {
    setBusy(recipe.id); setMessage('');
    try {
      await onCreate({ module: 'cuisine', kind: 'meal', title: planSlot + ' · ' + recipe.title, entry_date: planDay,
        data: { date: planDay, slot: planSlot, recipe: recipe.title, libraryId: recipe.id, ingredients: recipe.ingredients.split(';').join('\n') } });
      setPlanning('');
      setMessage(recipe.title + ' planifié le ' + new Date(planDay + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + '. Liste de courses mise à jour.');
    } catch { setMessage('Impossible de planifier cette recette.'); }
    finally { setBusy(''); }
  };
  const create = async (recipe: (typeof PERSONALIZED_RECIPES)[number]) => {
    setBusy(recipe.id); setMessage('');
    try {
      await onCreate({
        module: 'cuisine', kind: 'recipe', title: recipe.title, entry_date: null,
        data: { libraryId: recipe.id, category: recipe.category, origin: recipeStyle(recipe), portions: String(recipe.servings),
          duration: String(recipe.prepMin + recipe.cookMin),
          ingredients: recipe.ingredients.split(';').join('\n'),
          steps: recipe.steps.map((step, index) => String(index + 1) + '. ' + step).join('\n'),
          storage: recipe.storage },
      });
      setMessage('Recette ajoutée : ' + recipe.title);
    } catch { setMessage('Impossible d’ajouter cette recette.'); }
    finally { setBusy(''); }
  };
  const [openId, setOpenId] = useState('');
  return <section className="cuisine-library">
    <label className="cuisine-search"><Search size={18} /><input type="search" value={search} aria-label="Rechercher une recette" placeholder={'Rechercher parmi ' + PERSONALIZED_RECIPES.length + ' recettes'} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></label>
    <div className="cuisine-chips" role="tablist" aria-label="Catégorie">{categories.map((c) => <button key={c.id} role="tab" aria-selected={category === c.id} className={'cuisine-cat' + (category === c.id ? ' on' : '')}
      onClick={() => { setCategory(c.id); setPlanSlot(defaultSlot(c.id)); setPage(1); setOpenId(''); }}><Glyph name={dishIcon('', c.id)} tint={ROW_TINTS[categories.indexOf(c) % ROW_TINTS.length]} size={13} badge={24} /><span>{c.label}</span></button>)}</div>
    <div className="cuisine-filters">
      {TIMES.map((t) => <button key={t.value} className={'chip' + (maxMinutes === t.value ? ' on' : '')} aria-pressed={maxMinutes === t.value} onClick={() => { setMaxMinutes(t.value); setPage(1); }}>{t.label}</button>)}
      <select aria-label="Inspiration culinaire" value={style} onChange={(e) => { setStyle(e.target.value as CulinaryStyle); setPage(1); }}>
        {CULINARY_STYLES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select>
    </div>
    <div className="soft-card cuisine-list"><div className="cuisine-list-head"><h3 className="sport-title">Idées de recettes</h3><small>{filtered.length} recette{filtered.length > 1 ? 's' : ''}</small></div>{visible.map((recipe, i) => {
      const isAdded = existing.has(recipe.id), isOpen = openId === recipe.id;
      return <article className={'cuisine-row' + (isOpen ? ' open' : '')} key={recipe.id}>
        <button className="cuisine-row-head" aria-expanded={isOpen} onClick={() => setOpenId(isOpen ? '' : recipe.id)}>
          <Glyph name={dishIcon(recipe.title, recipe.category)} tint={ROW_TINTS[i % ROW_TINTS.length]} size={15} badge={30} />
          <span className="cuisine-row-text"><strong>{recipe.title}</strong><small>{recipe.prepMin + recipe.cookMin} min · {recipe.servings} portion{recipe.servings > 1 ? 's' : ''} · {culinaryStyleLabel(recipeStyle(recipe))}</small></span>
          <ChevronDown size={18} className="chev" />
        </button>
        {isOpen && <div className="cuisine-row-body">
          <SectionLabel>Ingrédients</SectionLabel>
          <ul className="cuisine-ingredients">{recipe.ingredients.split(';').map((x) => x.trim()).filter(Boolean).map((x) => <li key={x}>{x}</li>)}</ul>
          <SectionLabel>Préparation</SectionLabel>
          <ol className="cuisine-steps">{recipe.steps.map((step, k) => <li key={k}>{step}</li>)}</ol>
          <div className="button-group">
            <button className="button dark" disabled={Boolean(busy)} onClick={() => setPlanning(planning === recipe.id ? '' : recipe.id)}>Planifier</button>
            <button className="button ghost" disabled={Boolean(busy) || isAdded} onClick={() => void create(recipe)}>
              {isAdded ? 'Dans mes recettes' : busy === recipe.id ? 'Ajout…' : 'Ajouter à mes recettes'}
            </button>
            <HideButton id={'recipe:' + recipe.id} label={recipe.title} />
          </div>
          {planning === recipe.id && <div className="plan-inline">
            <label>Jour<input type="date" value={planDay} onChange={(e) => setPlanDay(e.target.value)} /></label>
            <label>Moment<select value={planSlot} onChange={(e) => setPlanSlot(e.target.value)}>{SLOTS.map((x) => <option key={x}>{x}</option>)}</select></label>
            <button className="button dark" disabled={Boolean(busy) || !planDay} onClick={() => void plan(recipe)}>Ajouter au planning</button>
          </div>}
        </div>}
      </article>;
    })}</div>
    <HiddenNote prefix="recipe:" />
    {visible.length < filtered.length && <button className="button ghost" onClick={() => setPage((p) => p + 1)}>Voir plus de recettes</button>}
    {message && <p role="status">{message}</p>}
  </section>;
}
