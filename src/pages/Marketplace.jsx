import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Plus,
  RefreshCw,
  SearchX,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { productService } from '../services/product.service';
import { showErrorToast } from '../utils/errorHandler';
import SearchBar from '../components/products/SearchBar';
import CategoryFilter from '../components/products/CategoryFilter';
import SortDropdown from '../components/products/SortDropdown';
import ProductGrid from '../components/products/ProductGrid';
import Pagination from '../components/common/Pagination';
import EmptyState from '../components/common/EmptyState';

export default function Marketplace() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    totalItems: 0,
  });
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('latest');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  // Debounce live search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const data = await productService.getProducts({
        search: debouncedSearch || undefined,
        category: category || undefined,
        sort,
        page,
        limit: 12,
      });
      setProducts(data.products || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, totalItems: 0 });
    } catch (err) {
      setFetchError(err);
      showErrorToast(err, 'Could not load marketplace listings.');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, category, sort, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const hasActiveFilters = Boolean(debouncedSearch || category || sort !== 'latest');

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setCategory('');
    setSort('latest');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Compact polished intro banner */}
      <section className="card overflow-hidden border-indigo-100 bg-white p-6 shadow-card sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
              <Sparkles className="h-3.5 w-3.5" />
              Private Campus Marketplace
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Find what you need, right down the hall.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              Reserve textbooks, electronics, stationery, and room essentials from fellow students. Pick up directly from the seller&apos;s room — zero shipping, zero platform fees.
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <MapPin className="h-3.5 w-3.5" />
              All listed items are currently available for in-hostel pickup
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Link to="/sell" className="btn-primary px-5 py-3">
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              Sell Something
            </Link>
            <Link to="/my-listings" className="btn-secondary px-4 py-3">
              Manage My Listings
            </Link>
          </div>
        </div>
      </section>

      {/* Search, sort & category controls */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar
            value={searchInput}
            onChange={setSearchInput}
            className="flex-1"
          />
          <div className="flex items-center gap-2">
            <SortDropdown
              value={sort}
              onChange={(val) => {
                setSort(val);
                setPage(1);
              }}
            />
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleClearFilters}
                className="btn-secondary shrink-0 px-3 py-2.5 text-xs"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Clear
              </button>
            ) : null}
          </div>
        </div>

        <CategoryFilter
          selected={category}
          onSelect={(val) => {
            setCategory(val);
            setPage(1);
          }}
        />
      </section>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs font-medium text-slate-500">
        <span>
          {isLoading
            ? 'Loading available items...'
            : `${pagination.totalItems} available ${
                pagination.totalItems === 1 ? 'listing' : 'listings'
              }${category ? ` in ${category}` : ''}${
                debouncedSearch ? ` matching "${debouncedSearch}"` : ''
              }`}
        </span>
      </div>

      {/* Product grid / error / empty states */}
      {fetchError && !isLoading ? (
        <EmptyState
          icon={RefreshCw}
          title="Unable to load products"
          description={fetchError.message || 'Please check your connection and try again.'}
          action={
            <button type="button" onClick={fetchProducts} className="btn-primary">
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          }
        />
      ) : !isLoading && products.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={hasActiveFilters ? 'No matching items found' : 'No items listed yet'}
          description={
            hasActiveFilters
              ? 'Try clearing your search or choosing a different category to see more items available in the hostel.'
              : 'Be the first student to list a book, calculator, or daily essential on HostelBazaar!'
          }
          action={
            hasActiveFilters ? (
              <button type="button" onClick={handleClearFilters} className="btn-secondary">
                Clear All Filters
              </button>
            ) : (
              <Link to="/sell" className="btn-primary">
                <Plus className="h-4 w-4" />
                Sell Something
              </Link>
            )
          }
        />
      ) : (
        <>
          <ProductGrid products={products} isLoading={isLoading} skeletonCount={8} />
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(nextPage) => {
              setPage(nextPage);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </>
      )}
    </div>
  );
}
