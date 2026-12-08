"use client";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { SlidersHorizontal, ChevronDown, X, ArrowDownWideNarrow } from "lucide-react";
import ProductCard, { type ProductCardData } from "@/components/product/ProductCard";
import { catalogMaterials } from "@/lib/product-materials";
import EditorialGridTile from "./EditorialGridTile";

export type CategoryProduct = ProductCardData;
type Facet = "Color" | "Material" | "Price" | "Category";
const sortOptions = ["Best Matches", "Newest", "Price Low to High", "Price High to Low"];
const facets: Facet[] = ["Category", "Color", "Material", "Price"];
const emptyFilters = (): Record<Facet, string[]> => ({ Color: [], Material: [], Price: [], Category: [] });

export default function CategoryGrid({ products }: { products: CategoryProduct[] }) {
  const [selected, setSelected] = useState(emptyFilters);
  const [sort, setSort] = useState(sortOptions[0]);
  const [panel, setPanel] = useState<Facet | "all">("all");
  const dialog = useRef<HTMLDialogElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState({ width: 100, offset: 0 });
  useEffect(() => {
    const track = rail.current;
    if (!track) return;
    const update = () => setThumb({ width: track.clientWidth / Math.max(1, track.scrollWidth) * 100, offset: track.scrollLeft / Math.max(1, track.scrollWidth) * 100 });
    const observer = new ResizeObserver(update);
    observer.observe(track); track.addEventListener("scroll", update, { passive: true }); update();
    return () => { observer.disconnect(); track.removeEventListener("scroll", update); };
  }, [products]);
  const items = useMemo(() => products.map((product) => {
    const low = Math.floor(product.price / 100) * 100;
    const values: Record<Facet, string[]> = {
      Color: (product.colors ?? []).map((color) => color.name),
      Material: catalogMaterials(product.name, product.description),
      Price: [low + "–" + (low + 100)],
      Category: [product.subcategory || (/\bcard case\b/i.test(product.name) ? "Card Cases" : product.category || "")].filter(Boolean),
    };
    return { product, values };
  }), [products]);
  const options = (facet: Facet) => Array.from(new Set(items.flatMap((item) => item.values[facet]))).sort((a,b) => a.localeCompare(b, undefined, { numeric: true }));
  const categories = options("Category");
  const results = items.filter(({ values }) => facets.every((facet) => !selected[facet].length || selected[facet].some((value) => values[facet].includes(value)))).map(({ product }) => product);
  if (sort === sortOptions[1]) results.sort((a,b) => Number(!!b.isNew) - Number(!!a.isNew));
  if (sort === sortOptions[2]) results.sort((a,b) => a.price - b.price);
  if (sort === sortOptions[3]) results.sort((a,b) => b.price - a.price);
  function toggle(facet: Facet, value: string) {
    setSelected((previous) => {
      const active = previous[facet].includes(value);
      return { ...previous, [facet]: active ? previous[facet].filter((label) => label !== value) : facet === "Category" ? [value] : [...previous[facet], value] };
    });
  }
  function openFilters(facet: Facet | "all") { setPanel(facet); dialog.current?.showModal(); }
  function reset() { setSelected(emptyFilters()); }
  const sortSelect = <select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)}>{sortOptions.map((option) => <option key={option}>{option}</option>)}</select>;

  return <div className="midas-catalog-content mx-auto max-w-[1600px]">
    {categories.length > 1 && <nav aria-label="Browse product categories" className="midas-category-nav">
      <div ref={rail} className="midas-category-rail">
        <button type="button" className={!selected.Category.length ? "is-active" : ""} aria-pressed={!selected.Category.length} onClick={() => setSelected((old) => ({ ...old, Category: [] }))}>All pieces</button>
        {categories.map((category) => <button type="button" key={category} className={selected.Category.includes(category) ? "is-active" : ""} aria-pressed={selected.Category.includes(category)} onClick={() => toggle("Category", category)}>{category}</button>)}
      </div>
      {thumb.width < 100 && <div className="midas-category-progress" aria-hidden="true"><span style={{ marginLeft: thumb.offset + "%", width: thumb.width + "%" }} /></div>}
    </nav>}
    <section className="midas-catalog-toolbar" aria-label="Product listing controls">
      <div className="midas-catalog-count"><span>THE COLLECTION</span><p aria-live="polite">{results.length} {results.length === 1 ? "piece" : "pieces"}</p></div>
      <div className="midas-catalog-actions">
        <button type="button" onClick={() => openFilters("all")} className="midas-filter-button"><SlidersHorizontal size={16} strokeWidth={1.35}/> Filters <span>{facets.reduce((sum, facet) => sum + selected[facet].length, 0) || ""}</span></button>
        <label className="midas-sort-control"><ArrowDownWideNarrow size={14} strokeWidth={1.35}/><span>Sort</span>{sortSelect}<ChevronDown size={12} strokeWidth={1.5}/></label>
      </div>
    </section>
    <div className="midas-collection-grid">
      {results.map((product, index) => <Fragment key={product.id}>
        <ProductCard {...product} collectionCard priority={index < 2} soldOut={product.inventory === 0}/>
        {index === 7 && results.length > 8 && <EditorialGridTile image="/hero-tabby-street.png" headline="A considered edit" ctaText="Discover the edit" ctaHref="/category/season-edit"/>}
      </Fragment>)}
    </div>
    {!results.length && <p className="midas-empty-catalog">No pieces match these filters. <button onClick={reset}>Clear filters</button></p>}
    <dialog ref={dialog} className="midas-filter-dialog" aria-labelledby="filter-heading">
      <div className="midas-filter-heading"><div><span>REFINE YOUR SELECTION</span><h2 id="filter-heading">{panel === "all" ? "Filters" : panel}</h2></div><button onClick={() => dialog.current?.close()} aria-label="Close filters"><X size={19} strokeWidth={1.35}/></button></div>
      {facets.filter((facet) => (panel === "all" || panel === facet) && options(facet).length).map((facet) => <fieldset key={facet}><legend>{facet}</legend>{options(facet).map((value) => <label key={value}><input type="checkbox" checked={selected[facet].includes(value)} onChange={() => toggle(facet,value)}/>{value}</label>)}</fieldset>)}
      {panel === "all" && <label className="midas-dialog-sort">Sort by {sortSelect}</label>}
      <div className="midas-filter-footer"><button onClick={reset}>Clear all</button><button onClick={() => dialog.current?.close()}>View {results.length} pieces</button></div>
    </dialog>
  </div>;
}